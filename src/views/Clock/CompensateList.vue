<template>
  <div class="content_box">
    <UserInformation />
    <p class="out_title">{{ title }}</p>
    <LightBox :lightBoxSwitch="lightBoxSwitch" :small="true">
      <div class="light_remind_text">
        <div class="remind_img">
          <img src="@/assets/img/clock/error.svg" class="bg" />
          <img src="@/assets/img/clock/error_in.svg" class="mark" />
        </div>
        是否要取消申請?
      </div>
      <div class="btn_box jcc">
        <button class="btn yellow l_size" @click="closeLightBox(true)">
          是
        </button>
        <button class="btn gray l_size" @click="closeLightBox(false)">
          否
        </button>
      </div>
    </LightBox>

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
              :maxDate="DateTimeEnd"
              v-model="DateTimeStart"
              @update:model-value="reData"
            >
              <template #input-icon>
                <Svg name="date"></Svg>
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
              :minDate="DateTimeStart"
              v-model="DateTimeEnd"
              @update:model-value="reData"
            >
              <template #input-icon>
                <Svg name="date"></Svg>
              </template>
            </Datepicker>
            <b class="title" :class="{ focus: DateTimeEnd }">結束時間</b>
          </label>
        </div>
        <div class="select_box mobile_50">
          <label class="select_main">
            <select
              v-model="store.getClockAmendParam.clockAmendType"
              required
              @change="reData"
            >
              <!-- <option value="" disabled>卡別</option> -->
              <option :value="null">全部</option>
              <option value="IN">上班卡</option>
              <option value="OUT">下班卡</option>
              <option value="ALL">全日</option>
            </select>
            <b class="title">卡別</b>
            <Svg name="arrow_b"></Svg>
          </label>
        </div>
        <div class="select_box mobile_50">
          <label class="select_main">
            <select
              v-model="store.getClockAmendParam.isComfirm"
              required
              @change="reData"
            >
              <!-- <option value="" disabled>進度</option> -->
              <option :value="null">全部</option>
              <option :value="true">簽核完成</option>
              <option :value="false">簽核中</option>
            </select>
            <b class="title">簽核狀態</b>
            <Svg name="arrow_b"></Svg>
          </label>
        </div>
        <div class="select_box mobile_50">
          <label class="select_main">
            <select
              v-model="store.getClockAmendParam.isApprove"
              required
              @change="reData"
            >
              <!-- <option value="" disabled>結果</option> -->
              <option :value="null">全部</option>
              <option :value="true">同意</option>
              <option :value="false">不同意</option>
            </select>
            <b class="title">簽核結果</b>
            <Svg name="arrow_b"></Svg>
          </label>
        </div>
        <!-- <a href="javascript:;" class="btn search" @click="reData">
          <img src="@/assets/img/icon/search.svg" />
          搜尋
        </a> -->
      </div>
      <div class="btn_box listUse">
        <router-link
          v-if="routeLimit.isCreate"
          to="Compensate/IN"
          class="btn yellow"
        >
          <img src="@/assets/img/icon/add.svg" />
          新增
        </router-link>
      </div>
    </div>

    <div
      class="table_box scroll"
      :class="{ noDataTable: store.getResultClockAmendBox.infos == 0 }"
    >
      <table>
        <thead>
          <tr>
            <th class="sort w_150 tc">
              <span>
                補卡日期
                <SortBtn
                  :situation="
                    store.getClockAmendParam.isDesc === false
                      ? '02'
                      : store.getClockAmendParam.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'clockDate'"
                  :apiSortName="store.getClockAmendParam.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th class="sort tc w_100">
              <span>
                卡別
                <SortBtn
                  :situation="
                    store.getClockAmendParam.isDesc === false
                      ? '02'
                      : store.getClockAmendParam.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'clockAmendTypeName'"
                  :apiSortName="store.getClockAmendParam.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th class="sort w_100 tc">
              <span>
                補卡時間
                <SortBtn
                  :situation="
                    store.getClockAmendParam.isDesc === false
                      ? '02'
                      : store.getClockAmendParam.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'shiftDate'"
                  :apiSortName="store.getClockAmendParam.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th class="min_w_200">
              <span> 申請說明 </span>
            </th>
            <th class="tc w_150">
              <span>
                簽核狀態
                <SortBtn
                  :situation="
                    store.getClockAmendParam.isDesc === false
                      ? '02'
                      : store.getClockAmendParam.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'isComfirm'"
                  :apiSortName="store.getClockAmendParam.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th class="w_225">
              <span>
                簽核結果
                <SortBtn
                  :situation="
                    store.getClockAmendParam.isDesc === false
                      ? '02'
                      : store.getClockAmendParam.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'isApprove'"
                  :apiSortName="store.getClockAmendParam.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th v-if="showToolBtnBox">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(data, id) in store.getResultClockAmendBox.infos"
            :key="id"
          >
            <td data-name="補卡日期" class="tc">{{ data.clockDate }}</td>
            <td data-name="卡別" class="tc">
              <p
                :class="{
                  c_main: data.clockAmendTypeName == '上班卡',
                }"
              >
                {{ data.clockAmendTypeName }}
              </p>
            </td>
            <td data-name="補卡時間" class="tc">
              {{
                data.workType === "02"
                  ? data.shiftDate
                    ? new Date(data.shiftDate).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: false,
                      })
                    : ""
                  : ""
              }}
            </td>
            <td data-name="申請說明">{{ data.clockAmendRemark }}</td>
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
                <p v-show="data.rejectRemark" class="mt_0d5rem">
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
                    name: 'CompensateView',
                    params: {
                      itemId: data.clockAmendId,
                    },
                  }"
                  v-if="routeLimit?.isRead"
                  class="td_green"
                >
                  <Svg name="detail"></Svg>
                  檢視
                </router-link>
                <a
                  href="javascript:;"
                  class="td_red"
                  v-if="data.isDelete == true && routeLimit?.isDelete"
                  @click="delLightBox(data.clockAmendId)"
                >
                  <Svg name="remove"></Svg>
                  取消申請
                </a>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div
      v-if="store.getResultClockAmendBox.infos == 0"
      class="noDataText"
    ></div>
    <Pagination
      v-if="store.resultClockAmendBox.totalCount > 0"
      :currentPage="store.getClockAmendParam.currentPage"
      :pageSize="store.getClockAmendParam.pageSize"
      :totalCount="store.resultClockAmendBox.totalCount"
      @pageChange="pageChange"
      @pageSizeChange="pageSizeChange"
    />
  </div>
</template>

<script>
import { ref, computed, onMounted, onUnmounted } from "vue";
import UserInformation from "@/components/UserInformation.vue";
import Svg from "@/components/ShowSvg.vue";
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/dist/main.css";
import Pagination from "@/components/Pagination.vue";
import LightBox from "@/components/LightBox.vue";
import { routeInfo, resetEvent } from "@/assets/js/common";
import { useStoreClock } from "@/store/clock";
import { useRouter, onBeforeRouteLeave } from "vue-router";
import SortBtn from "@/components/SortBtn.vue";

export default {
  props: {
    title: String,
  },
  components: {
    UserInformation,
    Svg,
    Datepicker,
    Pagination,
    LightBox,
    SortBtn,
  },
  setup() {
    const store = useStoreClock();
    let DateTimeStart = ref();
    let DateTimeEnd = ref();
    const InType = false;
    const routeLimit = computed(() =>
      routeInfo.value.find((item) => item.menuName === "CompensateList")
    );
    const router = useRouter();

    const showToolBtnBox = computed(
      () =>
        routeLimit.value.isRead ||
        (store.getResultClockAmendBox?.infos?.find((item) => item.isDelete) &&
          routeLimit.value.isDelete)
    );

    // 動態 c${ 1 ~ 4 } class 加入
    const free_amount = ref();
    const amount_list = ref([]);
    function countFreeAmount(refBind, list) {
      refBind?.map((item) => list.push(item.children.length));
    }

    onBeforeRouteLeave(async(to)=>{
      // 該事件在跳轉時執行
      const whitelist = ["CompensateList", "Compensate", "CompensateView"];
      // 設置白名單，訪問以下的名稱就可以保留搜尋條件
      if (
        whitelist.indexOf(
          to.name
        ) === -1
      ) {
        // 如果不在白名單，就直接reset
        await resetEvent("compensate");
      }
    });

    onMounted(async () => {
      document.querySelector("body").classList.add("loading");
      if (store.getClockAmendParam.searchDateStart) {
        DateTimeStart.value = format(
          new Date(store.getClockAmendParam.searchDateStart)
        );
      }
      if (store.getClockAmendParam.searchDateEnd) {
        DateTimeEnd.value = format(
          new Date(store.getClockAmendParam.searchDateEnd)
        );
      }
      await Promise.all([store.actionGetAmendAsync()]);
      countFreeAmount(free_amount.value, amount_list.value);
      document.querySelector("body").classList.remove("loading");
    });

    const format = (date) => {
      const day = date.getDate();
      const month = date.getMonth() + 1;
      const year = date.getFullYear();
      return `${year}/${month}/${day}`;
    };

    let applyType = ref(null);
    let scheduleType = ref(null);
    let resultType = ref(null);
    let DateTimeStartChange = ref();
    let DateTimeEndChange = ref();

    const reData = async () => {
      document.querySelector("body").classList.add("loading");
      if (DateTimeStart.value && DateTimeEnd.value) {
        if (DateTimeStart.value > DateTimeEnd.value) {
          DateTimeEnd.value = null;
        }
      }
      store.getClockAmendParam.searchDateStart = DateTimeStart.value
        ? format(new Date(DateTimeStart.value))
        : "";
      store.getClockAmendParam.searchDateEnd = DateTimeEnd.value
        ? format(new Date(DateTimeEnd.value))
        : "";
      store.getClockAmendParam.currentPage = 1;
      await store.actionGetAmendAsync();
      amount_list.value = [];
      countFreeAmount(free_amount.value, amount_list.value);
      document.querySelector("body").classList.remove("loading");
    };

    const pageChange = async (goToPage) => {
      document.querySelector("body").classList.add("loading");
      store.getClockAmendParam.currentPage = goToPage;
      await store.actionGetAmendAsync();
      amount_list.value = [];
      countFreeAmount(free_amount.value, amount_list.value);
      document.querySelector("body").classList.remove("loading");
    };

    const pageSizeChange = async (pageSize) => {
      document.querySelector("body").classList.add("loading");
      store.getClockAmendParam.pageSize = pageSize;
      store.getClockAmendParam.currentPage = 1;
      await store.actionGetAmendAsync();
      amount_list.value = [];
      countFreeAmount(free_amount.value, amount_list.value);
      document.querySelector("body").classList.remove("loading");
    };

    let lightBoxSwitch = ref(false); // LightBox元件的開關
    let delClockAmendId;

    const delLightBox = (index) => {
      lightBoxSwitch.value = true;
      delClockAmendId = index;
    };

    const closeLightBox = async (e) => {
      if (e === true) {
        document.querySelector("body").classList.add("loading");
        store.delClockAmendParam = delClockAmendId;
        await store.actionDelClockAmendAsync();
        await store.actionGetAmendAsync();
        amount_list.value = [];
        countFreeAmount(free_amount.value, amount_list.value);
        document.querySelector("body").classList.remove("loading");
      }
      lightBoxSwitch.value = false;
    };

    const sortEvent = async (sortName) => {
      document.querySelector("body").classList.add("loading");
      if (store.getClockAmendParam.orderBy === sortName) {
        if (store.getClockAmendParam.isDesc) {
          store.getClockAmendParam.isDesc = false;
          store.getClockAmendParam.orderBy = "";
        } else {
          store.getClockAmendParam.isDesc = true;
        }
      } else {
        store.getClockAmendParam.orderBy = sortName;
        store.getClockAmendParam.isDesc = false;
      }
      await store.actionGetAmendAsync();
      amount_list.value = [];
      countFreeAmount(free_amount.value, amount_list.value);
      document.querySelector("body").classList.remove("loading");
    };

    return {
      store,
      InType,
      DateTimeStart,
      DateTimeEnd,
      format,
      reData,
      applyType,
      scheduleType,
      resultType,
      DateTimeStartChange,
      DateTimeEndChange,
      routeLimit,
      pageChange,
      pageSizeChange,
      lightBoxSwitch,
      delLightBox,
      closeLightBox,
      showToolBtnBox,
      free_amount,
      amount_list,
      sortEvent,
    };
  },
};
</script>
