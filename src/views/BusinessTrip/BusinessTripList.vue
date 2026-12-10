<script setup>
import { ref, watch, watchEffect, onMounted, computed, onUnmounted } from "vue";
import UserInformation from "@/components/UserInformation.vue";
import ShowSvg from "@/components/ShowSvg.vue";
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/dist/main.css";
import Pagination from "@/components/Pagination.vue";
import LightBox from "@/components/LightBox.vue";
import { routeInfo, dateFactory, resetEvent } from "@/assets/js/common";
import { useStoreGoOut } from "@/store/BusinessTrip";
import { useRouter, onBeforeRouteLeave } from "vue-router";
import SortBtn from "@/components/SortBtn.vue";

// out title
defineProps({
  title: String,
});

const store = useStoreGoOut();
const router = useRouter();

const DateTimeStart = ref();
const DateTimeEnd = ref();
const routeLimit = computed(() =>
  routeInfo.value.find((item) => item.menuName === "BusinessTripList")
);
const showToolBtnBox = computed(
  () =>
    routeLimit.value.isRead ||
    (store.getResultGoOutBox?.infos?.find((item) => item.isDelete) &&
      routeLimit.value.isDelete)
);

// 動態 c${ 1 ~ 4 } class 加入
const free_amount = ref();
const amount_list = ref([]);
function countFreeAmount(refBind, list) {
  refBind?.map((item) => list.push(item.children.length));
}

const format = (date) => {
  const day = date.getDate();
  const month = date.getMonth() + 1;
  const year = date.getFullYear();

  return `${year}/${month}/${day}`;
};

const clockWhereData = ref({
  isClockAnywhere: computed(() =>
    store.getResultGoOutBox?.infos?.find(
      (item) => item.isClockAnywhere === true
    )
  ),
  remindLightBoxSwitch: false,
  clockWhereLightBoxSwitch: false,
  getClockWhere: async (id) => {
    store.goGooutAnywhereParam.gooutId = id;
    document.querySelector("body").classList.add("loading");
    await store.actionGetGooutAnywhereClockAsync();
    document.querySelector("body").classList.remove("loading");
    if (store.resultErrorMessage !== "") {
      clockWhereData.value.remindLightBoxSwitch = true;
    } else {
      clockWhereData.value.clockWhereLightBoxSwitch = true;
    }
  },
});

onBeforeRouteLeave(async(to)=>{
  // 該事件在跳轉時執行
  const whitelist = [
    "BusinessTripList",
    "BusinessTripAdd",
    "BusinessTripView",
    "BusinessTripCancel",
  ];
  // 設置白名單，訪問以下的名稱就可以保留搜尋條件
  if (
    whitelist.indexOf(to.name) === -1
  ) {
    // 如果不在白名單，就直接reset
    await resetEvent("businessTrip");
  }
});

onMounted(async () => {
  document.querySelector("body").classList.add("loading");
  if (store.goOutParam.searchDateStart) {
    DateTimeStart.value = store.goOutParam.searchDateStart;
  }

  if (store.goOutParam.searchDateEnd) {
    DateTimeEnd.value = store.goOutParam.searchDateEnd;
  }

  await store.actionGetGoOutAsync();
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
});

const reData = async () => {
  document.querySelector("body").classList.add("loading");
  if (DateTimeStart.value && DateTimeEnd.value) {
    if (DateTimeStart.value > DateTimeEnd.value) {
      DateTimeEnd.value = null;
    }
  }
  store.goOutParam.currentPage = 1;
  store.goOutParam.searchDateStart = DateTimeStart.value
    ? format(new Date(DateTimeStart.value))
    : "";
  store.goOutParam.searchDateEnd = DateTimeEnd.value
    ? format(new Date(DateTimeEnd.value))
    : "";
  await store.actionGetGoOutAsync();
  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
};

const pageChange = async (goToPage) => {
  document.querySelector("body").classList.add("loading");
  store.goOutParam.currentPage = goToPage;
  await store.actionGetGoOutAsync();
  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
};

const pageSizeChange = async (pageSize) => {
  document.querySelector("body").classList.add("loading");
  store.goOutParam.pageSize = pageSize;
  store.goOutParam.currentPage = 1;
  await store.actionGetGoOutAsync();
  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
};

const sortEvent = async (sortName) => {
  document.querySelector("body").classList.add("loading");
  if (store.goOutParam.orderBy === sortName) {
    if (store.goOutParam.isDesc) {
      store.goOutParam.isDesc = false;
      store.goOutParam.orderBy = "";
    } else {
      store.goOutParam.isDesc = true;
    }
  } else {
    store.goOutParam.orderBy = sortName;
    store.goOutParam.isDesc = false;
  }
  await store.actionGetGoOutAsync();
  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
};

let lightBoxSwitch = ref(false); // LightBox元件的開關
let delGoOutId;

const delLightBox = (n) => {
  lightBoxSwitch.value = true;
  delGoOutId = n;
};

const closeLightBox = async (e) => {
  if (e === true) {
    document.querySelector("body").classList.add("loading");
    store.gooutId = delGoOutId;
    await store.actionDelGoOutAsync(),
      await store.actionGetGoOutAsync(),
      (amount_list.value = []);
    countFreeAmount(free_amount.value, amount_list.value);
    document.querySelector("body").classList.remove("loading");
  }
  lightBoxSwitch.value = false;
};
</script>

<template>
  <LightBox :lightBoxSwitch="lightBoxSwitch" :small="true">
    <div class="light_remind_text">
      <div class="remind_img">
        <img src="@/assets/img/clock/error.svg" class="bg" />
        <img src="@/assets/img/clock/error_in.svg" class="mark" />
      </div>
      是否要取消申請?
    </div>
    <div class="btn_box jcc">
      <button class="btn yellow l_size" @click="closeLightBox(true)">是</button>
      <button class="btn gray l_size" @click="closeLightBox(false)">否</button>
    </div>
  </LightBox>
  <LightBox :lightBoxSwitch="clockWhereData.remindLightBoxSwitch" :small="true">
    <div class="light_remind_text normal">
      <img src="@/assets/img/icon/warning.svg" />
      <p>
        {{ store.resultErrorMessage }}
      </p>
    </div>
    <div class="btn_box jcc">
      <a
        href="javascript:;"
        class="btn deep l_size long_size"
        @click="clockWhereData.remindLightBoxSwitch = false"
      >
        關閉
      </a>
    </div>
  </LightBox>
  <LightBox
    :lightBoxSwitch="clockWhereData.clockWhereLightBoxSwitch"
    :small="false"
    :showCloseBtn="true"
    @closeLightBox="clockWhereData.clockWhereLightBoxSwitch = false"
  >
    <p class="light_box_title">打卡地點</p>
    <div class="table_box inJump nomargin">
      <table>
        <thead>
          <tr>
            <th class="tc w_120">日期</th>
            <th class="tc">上班</th>
            <th class="tc">下班</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, id) in store.resultGooutAnywhere.infos" :key="id">
            <td data-name="日期" class="tc">
              {{
                item.clockDate
                  ? new Date(item.clockDate).toLocaleDateString()
                  : ""
              }}
            </td>
            <td data-name="上班" class="tc">
              <template v-if="item.clockId"
                ><span class="c_main">{{ item.inLat }}</span> ,
                {{ item.inLng }}</template
              >
              <template v-else><span class="c_out">未打卡</span></template>
            </td>
            <td data-name="下班" class="tc">
              <template v-if="item.clockId"
                ><span class="c_main">{{ item.outLat }}</span> ,
                {{ item.outLng }}</template
              >
              <template v-else><span class="c_out">未打卡</span></template>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </LightBox>

  <div class="content_box">
    <UserInformation />
    <p class="out_title">{{ title }}</p>
    <div class="tool_box">
      <div class="search_box">
        <div class="text_box has_icon date">
          <label class="text_main">
            <Datepicker
              class="date_picker_fit"
              :class="{ haveVal: DateTimeStart }"
              week-start="0"
              locale="zh-TW"
              hideOffsetDates
              autoApply
              showNowButton
              nowButtonLabel="TODAY"
              :clearable="true"
              :enableTimePicker="false"
              :format="format"
              v-model="DateTimeStart"
              @update:model-value="reData"
            >
              <template #input-icon>
                <ShowSvg name="date" />
              </template>
            </Datepicker>
            <b class="title" :class="{ focus: DateTimeStart }">開始時間</b>
          </label>
        </div>
        <div class="text_box has_icon date">
          <label class="text_main">
            <Datepicker
              class="date_picker_fit"
              :class="{ haveVal: DateTimeEnd }"
              week-start="0"
              locale="zh-TW"
              hideOffsetDates
              autoApply
              showNowButton
              nowButtonLabel="TODAY"
              :clearable="true"
              :enableTimePicker="false"
              :format="format"
              v-model="DateTimeEnd"
              :minDate="DateTimeStart"
              @update:model-value="reData"
            >
              <template #input-icon>
                <ShowSvg name="date" />
              </template>
            </Datepicker>
            <b class="title" :class="{ focus: DateTimeEnd }">結束時間</b>
          </label>
        </div>
        <div class="select_box mobile_50">
          <label class="select_main">
            <select
              v-model="store.goOutParam.isComfirm"
              required
              @change="reData"
            >
              <option :value="null">全部</option>
              <option :value="true">簽核完成</option>
              <option :value="false">簽核中</option>
            </select>
            <b class="title">簽核狀態</b>
            <ShowSvg name="arrow_b" />
          </label>
        </div>
        <div class="select_box mobile_50">
          <label class="select_main">
            <select
              v-model="store.goOutParam.isApprove"
              required
              @change="reData"
            >
              <option :value="null">全部</option>
              <option :value="true">同意</option>
              <option :value="false">不同意</option>
            </select>
            <b class="title">簽核結果</b>
            <ShowSvg name="arrow_b" />
          </label>
        </div>
      </div>
      <div class="btn_box listUse">
        <router-link
          v-if="routeLimit.isCreate"
          :to="{
            name: 'BusinessTripAdd',
          }"
          class="btn yellow"
        >
          <img src="@/assets/img/icon/add.svg" />
          新增
        </router-link>
      </div>
    </div>

    <div
      class="table_box scroll"
      :class="{ noDataTable: store.getResultGoOutBox.infos == 0 }"
    >
      <table>
        <thead>
          <tr>
            <th class="sort w_200 tc">
              <span>
                開始時間
                <SortBtn
                  :situation="
                    store.goOutParam.isDesc === false
                      ? '02'
                      : store.goOutParam.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'goOutStartDate'"
                  :apiSortName="store.goOutParam.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th class="sort w_200 tc">
              <span>
                結束時間
                <SortBtn
                  :situation="
                    store.goOutParam.isDesc === false
                      ? '02'
                      : store.goOutParam.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'goOutEndDate'"
                  :apiSortName="store.goOutParam.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th class="sort w_100 tc">
              <span>
                打卡
                <SortBtn
                  :situation="
                    store.goOutParam.isDesc === false
                      ? '02'
                      : store.goOutParam.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'isFreeClock'"
                  :apiSortName="store.goOutParam.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <!-- <th class="sort w_250">
              <span>
                外出地點
                <SortBtn
                  :situation="
                    store.goOutParam.isDesc === false
                      ? '02'
                      : store.goOutParam.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'gooutCityName'"
                  :apiSortName="store.goOutParam.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th> -->
            <th class="sort w_120" v-if="clockWhereData.isClockAnywhere">
              打卡地點
            </th>
            <th class="min_w_200">
              <span> 申請說明 </span>
            </th>
            <th class="w_150">
              <span> 車用租借 </span>
            </th>
            <th class="sort tc w_150">
              <span>
                簽核狀態
                <SortBtn
                  :situation="
                    store.goOutParam.isDesc === false
                      ? '02'
                      : store.goOutParam.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'isComfirm'"
                  :apiSortName="store.goOutParam.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th class="sort w_200">
              <span>
                簽核結果
                <SortBtn
                  :situation="
                    store.goOutParam.isDesc === false
                      ? '02'
                      : store.goOutParam.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'isApprove'"
                  :apiSortName="store.goOutParam.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th v-if="showToolBtnBox">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(data, id) in store.getResultGoOutBox.infos"
            :key="data.index"
          >
            <td data-name="開始時間" class="tc c_main keep nowrap">
              {{
                data.gooutStartDate
                  ? dateFactory.dateFormatWithZero(
                      new Date(data.gooutStartDate)
                    )
                  : ""
              }}
              {{ data.gooutStartTime }}
            </td>
            <td data-name="結束時間" class="tc keep nowrap">
              {{
                data.gooutEndDate
                  ? dateFactory.dateFormatWithZero(new Date(data.gooutEndDate))
                  : ""
              }}
              {{ data.gooutEndTime }}
            </td>
            <td data-name="打卡" class="tc">
              <p v-if="data.isFreeClock == true">否</p>
              <p v-else>是</p>
            </td>
            <!-- <p :class="data.isApprove == '同意' ? 'c_green' : 'c_red'">{{ data.isApprove }}</p> -->
            <!-- <td data-name="外出地點">
              {{ data.gooutCityName }}{{ data.gooutTownName
              }}{{ data.gooutAddress }}
            </td> -->
            <td
              data-name="打卡地點"
              class="tc"
              v-if="clockWhereData.isClockAnywhere"
            >
              <a
                href="javascript:;"
                @click="clockWhereData.getClockWhere(data.gooutId)"
                v-if="data.isClockAnywhere"
                ><ShowSvg name="preview"></ShowSvg
              ></a>
            </td>
            <td data-name="申請說明">{{ data.gooutRemark }}</td>
            <td data-name="車用租借" class="tc">{{ data?.carNumber ? data.carNumber : '-' }}</td>
            <td data-name="簽核狀態" class="tc">
              <p :class="{ c_font_href: data.isComfirm == '簽核中' }">
                {{ data.isComfirm }}
              </p>
            </td>
            <td data-name="簽核結果">
              <div>
                <p
                  :class="{
                    c_green: data.isApprove == '同意',
                    c_red: data.isApprove == '不同意',
                  }"
                >
                  {{ data.isApprove }}
                </p>
                <p class="mt_0d5rem" v-if="data.rejectRemark != null">
                  {{ data.rejectRemark }}
                </p>
                <p v-if="!data.isApprove">-</p>
              </div>
            </td>
            <td
              class="from_tools"
              v-if="showToolBtnBox"
              :class="`c${amount_list[id]}`"
            >
              <div class="from_tools_box free_amount" ref="free_amount">
                <router-link
                  :to="{
                    name: 'BusinessTripView',
                    params: {
                      itemId: data.gooutId,
                    },
                  }"
                  v-if="routeLimit?.isRead"
                  class="td_green"
                >
                  <ShowSvg name="detail"></ShowSvg>
                  檢視
                </router-link>
                <router-link
                  v-if="
                    data.isCancel === false &&
                    data.workflowCancelId !== null &&
                    routeLimit?.isRead
                  "
                  :to="{
                    name: 'BusinessTripCancelView',
                    params: {
                      itemId: data.gooutId,
                      cancelId: data.workflowCancelId ?? 0,
                    },
                  }"
                  class="td_green"
                >
                  <ShowSvg name="detail"></ShowSvg>
                  註銷檢視
                </router-link>
                <router-link
                  v-if="
                    data.isCancel === true && data.workflowCancelId === null
                  "
                  :to="{
                    name: 'BusinessTripCancel',
                    params: {
                      itemId: data.gooutId,
                      cancelId: data.workflowItemId ?? 0,
                    },
                  }"
                  class="td_org"
                >
                  <ShowSvg name="cancel"></ShowSvg>
                  註銷
                </router-link>
                <a
                  href="javascript:;"
                  class="td_red"
                  v-if="data.isDelete == true && routeLimit?.isDelete"
                  @click="delLightBox(data.gooutId)"
                >
                  <ShowSvg name="remove" />
                  取消申請
                </a>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="store.getResultGoOutBox.infos == 0" class="noDataText"></div>
    <Pagination
      v-if="store.resultGoOutBox.totalCount > 0"
      :currentPage="store.goOutParam.currentPage"
      :pageSize="store.goOutParam.pageSize"
      :totalCount="store.resultGoOutBox.totalCount"
      @pageChange="pageChange"
      @pageSizeChange="pageSizeChange"
    />
  </div>
</template>
