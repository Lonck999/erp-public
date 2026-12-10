<script setup>
import UserInformation from "@/components/UserInformation.vue";
import ShowSvg from "@/components/ShowSvg.vue";
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/src/VueDatePicker/style/main.scss";
import dayjs from "dayjs";
import { routeInfo } from "@/assets/js/common";
import { ref, computed, onMounted, onUnmounted } from "vue";
import { useStoreMeeting } from "@/store/meeting";
import { useStoreDropdowns } from "@/store/dropdowns";
import { format, dateFactory } from "@/assets/js/common.js";
import LightBox from "@/components/LightBox.vue";
import Pagination from "@/components/Pagination.vue";
import { useField } from "vee-validate";
import * as Yup from "yup";
import { useRouter } from "vue-router";
import { storeToRefs } from "pinia";

// out title
defineProps({
  title: String,
});

let userData = null;
const store = useStoreMeeting();
const {
  param_getMeetingList : paramGet,
  resultMeetingList
} = storeToRefs(store);
const {
  actionGetMeetingList,
  initParamGetMeetingList,
  actionDeleteMeeting,
  actionDeleteRejectMeeting,
} = store;

const storeDropdowns = useStoreDropdowns();
const {
  resultDropdownMeetingRoom : dd_meetingRoom,
  resultDropdownMeetingRoomRentPurpose : dd_rentPurpose,
} = storeToRefs(storeDropdowns);
const {
  actionGetDropdownMeetingRoomAsync,
  actionGetDropdownMeetingRoomRentPurposeAsync,
} = storeDropdowns;

const router = useRouter();
const date = ref("");
const showToolBtnBox = computed(
  () =>
    routeLimit.value.isRead ||
    (resultMeetingList.value?.infos?.find((item) => item.isDelete) &&
      routeLimit.value.isDelete)
);

onUnmounted(() => {
  // 該事件在跳轉時執行
  const whitelist = ["MeetingList", "MeetingAdd", "MeetingView", "MeetingInsetList"];
  // 設置白名單，訪問以下的名稱就可以保留搜尋條件
  if (
    whitelist.indexOf(router.options.history.state.current.split("/")[1]) !== -1
  ) {
    // 判斷即將跳轉過去的路由名稱是否有在白名單內
    sessionStorage.setItem("storeData", JSON.stringify(paramGet.value));
    // 設置sessionStorage(網頁關掉之後就會自己消失的localStorage)
  } else {
    sessionStorage.removeItem("storeData");
    sessionStorage.removeItem("sortData");
    // 跳轉到非白名單的頁面，移除儲存的搜尋條件
  }
  sessionStorage.removeItem("isReload");
  // 只要畫面一跳轉"isReload"就會被拿掉，重新整理不會觸發這件事

  initParamGetMeetingList();
  storeDropdowns.$reset();
});

onMounted(async () => {
  document.querySelector("body").classList.add("loading");
  userData = JSON.parse(localStorage.getItem("erpUserInfo"));

  const storeData = JSON.parse(sessionStorage.getItem("storeData"));
  if (!sessionStorage.getItem("isReload") && storeData) {
    // 沒有"isReload" & storeData有東西的情況下才會執行
    sessionStorage.setItem("isReload", "set");
    // 設置"isReload"，用來判斷是否重新整理過
    paramGet.value = storeData;
    date.value = storeData.rentOffDate;
    if (sessionStorage.getItem("sortData")) {
      const nowSortArray = JSON.parse(sessionStorage.getItem("sortData"));
      document
        .querySelector(
          `tr:has(th.sort) th:nth-child(${nowSortArray.index + 1}) span a`
        )
        .classList.add(nowSortArray.className);
    }
  }

  Promise.all([
    await actionGetMeetingList(),
    await actionGetDropdownMeetingRoomAsync(),
    await actionGetDropdownMeetingRoomRentPurposeAsync(),
  ])

  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
});

// 搜尋相關
const searchEvent = async (changePage) => {
  document.querySelector("body").classList.add("loading");

  paramGet.value.rentOffDate = date.value
    ? format(new Date(date.value))
    : "";
  if (!changePage) {
    paramGet.value.currentPage = 1;
  }

  await actionGetMeetingList();

  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
};

// 分頁相關
const pageChange = (goToPage) => {
  paramGet.value.currentPage = goToPage;
  searchEvent(true);
};

const pageSizeChange = (pageSize) => {
  paramGet.value.pageSize = pageSize;
  paramGet.value.currentPage = 1;
  searchEvent();
};

const sort = async (name, event) => {
  document.querySelector("body").classList.add("loading");
  const domClear = () => {
    document.querySelectorAll(".sort").forEach((e) => {
      e.classList.remove("sort_up");
      e.classList.remove("sort_down");
    });
  };

  paramGet.value.orderBy = name;

  if (event.target.classList.contains("sort_down")) {
    domClear();
    event.target.classList.add("sort_up");
    paramGet.value.isDesc = true;
  } else if (event.target.classList.contains("sort_up")) {
    domClear();
    paramGet.value.isDesc = true;
    // only for on orderBy
    paramGet.value.orderBy = name;
  } else {
    domClear();
    event.target.classList.add("sort_down");
    paramGet.value.isDesc = false;
  }

  await searchEvent();

  const sortArrayData = {
    index: null,
    className: "",
  };
  const sortArray = Array.from(document.querySelectorAll("tr:has(th.sort) th"));
  sortArrayData.index = sortArray.findIndex((e) => {
    return e.querySelector(".sort_down") || e.querySelector(".sort_up");
  });
  sortArrayData.className = paramGet.value.isDesc
    ? "sort_up"
    : "sort_down";
  if (sortArrayData.index >= 0) {
    sessionStorage.setItem("sortData", JSON.stringify(sortArrayData));
  } else {
    sessionStorage.removeItem("sortData");
  }

  document.querySelector("body").classList.remove("loading");
};

// routeLimit
const routeLimit = computed(() =>
  routeInfo.value.find((item) => item.menuName === "MeetingList")
);

// 動態 c${ 1 ~ 4 } class 加入
const free_amount = ref();
const amount_list = ref([]);
function countFreeAmount(refBind, list) {
  refBind?.map((item) => list.push(item.children.length));
}


// vee validate -------
const {
  value: vee_value,
  errorMessage,
  validate,
  resetField,
} = useField("vee_test", Yup.string().required("此為必填欄位"));

// lightBox
const lightBoxSwitch = ref(false);
const decision = ref("");
const nowRentMeetingRoomApplyId = ref(null);

const showLightBox = (eventName, id) => {
  decision.value = eventName;
  nowRentMeetingRoomApplyId.value = id;
  lightBoxSwitch.value = true;
}

// 取消租借
const cancelRent = async () => {
  document.querySelector("body").classList.add("loading");
  await actionDeleteMeeting(nowRentMeetingRoomApplyId.value);
  await actionGetMeetingList();
  document.querySelector("body").classList.remove("loading");
  lightBoxSwitch.value = false;
}

// 租借註銷
const rejectConfirm = async () => {
  document.querySelector("body").classList.add("loading");
  await validate();
  if (errorMessage.value) {
    document.querySelector("body").classList.remove("loading");
    return;
  }
  await actionDeleteRejectMeeting({
    rentMeetingRoomApplyId: nowRentMeetingRoomApplyId.value,
    cancelRemark: vee_value.value
  })
    await actionGetMeetingList();
  document.querySelector("body").classList.remove("loading");
  lightBoxSwitch.value = false;
  resetField();
}
const rejectClose = () => {
  lightBoxSwitch.value = false;
  resetField();
};

</script>

<template>
  <LightBox :lightBoxSwitch="lightBoxSwitch" class="small">
    <template v-if="decision === 'cancel'">
      <div class="light_remind_text normal">
        <p><img src="@/assets/img/icon/warning.svg" /></p>
        <p>確定取消會議室租借?</p>
      </div>

      <div class="btn_box jcc">
        <button class="btn yellow l_size" @click="cancelRent">是</button>
        <button class="btn gray l_size" @click="lightBoxSwitch = false">否</button>
      </div>
    </template>

    <template v-else-if="decision === 'reject'">
      <div class="light_remind_text normal">
        <p><img src="@/assets/img/icon/warning.svg" /></p>
        <div class="light_box_title">出借會議室註銷</div>

        <div class="textarea_box full" :class="{ type_red: errorMessage }">
          <label>
            <textarea
              name="overtimeRemark"
              cols="30"
              rows="10"
              v-model="vee_value"
              maxlength="200"
            />

            <b class="title">註銷原因</b>
            <span class="textCount"> {{ vee_value?.length ?? 0 }} / 200</span>

            <span class="remind_text" v-show="errorMessage">
              {{ errorMessage }}
            </span>
          </label>
        </div>
      </div>
      <div class="btn_box jcc">
        <button class="btn pink l_size" @click="rejectConfirm()">註銷</button>
        <button class="btn gray l_size" @click="rejectClose()">取消</button>
      </div>
    </template>
  </LightBox>
  <div class="content_box">
    <UserInformation />
    <p class="out_title">{{ title }}</p>
    <div class="tool_box">
      <div class="search_box">
        <div class="text_box has_icon date full">
          <label class="text_main">
            <Datepicker
              class="date_picker_fit"
              :class="{ haveVal: date }"
              week-start="0"
              locale="zh-TW"
              hideOffsetDates
              autoApply
              showNowButton
              nowButtonLabel="TODAY"
              :clearable="true"
              :enableTimePicker="false"
              :format="format"
              v-model="date"
              @update:model-value="searchEvent"
            >
              <template #input-icon>
                <ShowSvg name="date" />
              </template>
            </Datepicker>
            <b class="title" :class="{ focus: date }">租借日期</b>
          </label>
        </div>

        <div class="select_box">
          <label class="select_main">
            <select
              required
              v-model="paramGet.meetingRoomId"
              @change="searchEvent"
            >
              <!-- <option value="" disabled>會議室名稱</option> -->
              <option :value="null">全部</option>
              <template v-for="(item, id) in dd_meetingRoom.infos" :key="item.value">
                <option :value="item.value">
                  {{ item.text }}
                </option>
              </template>
            </select>
            <b class="title">會議室名稱</b>
            <ShowSvg name="arrow_b"></ShowSvg>
          </label>
        </div>

        <div class="select_box">
          <label class="select_main">
            <select
              required
              v-model="paramGet.rentPurpose"
              @change="searchEvent"
            >
              <!-- <option value="" disabled>租借目的</option> -->
              <option :value="null">全部</option>
              <template v-for="(item, id) in dd_rentPurpose.infos" :key="item.value">
                <option :value="item.value">
                  {{ item.text }}
                </option>
              </template>
            </select>
            <b class="title">租借目的</b>
            <ShowSvg name="arrow_b"></ShowSvg>
          </label>
        </div>

        <div class="select_box">
          <label class="select_main">
            <select
              required
              v-model="paramGet.rentApplyStatus"
              @change="searchEvent"
            >
              <!-- <option value="" disabled>簽核狀態</option> -->
              <option :value="null">全部</option>
              <option value="01">申請中</option>
              <option value="02">同意</option>
              <option value="03">駁回</option>
            </select>
            <b class="title">簽核狀態</b>
            <ShowSvg name="arrow_b"></ShowSvg>
          </label>
        </div>
      </div>

      <div class="btn_box listUse">
        <router-link
          v-if="routeLimit.isCreate"
          :to="{ name: 'MeetingAdd' }"
          class="btn yellow"
        >
          <img src="@/assets/img/icon/add.svg" />
          新增
        </router-link>
        <router-link
          :to="{
            name: 'MeetingList',
          }"
          class="btn gray"
        >
          <img src="@/assets/img/icon/turn-back.svg" />
          返回
        </router-link>
      </div>
    </div>

    <div
      class="table_box"
      :class="{ noDataTable: resultMeetingList.infos?.length == 0 }"
    >
      <table>
        <thead>
          <tr>
            <th class="w_200 tc">
              <span>
                會議室名稱
              </span>
            </th>

            <th class="sort w_200 tc">
              <span>
                租借日期
                <a
                  href="javascript:;"
                  class="sort"
                  @click="sort('rentStartTime', $event)"
                >
                  <ShowSvg name="sort"></ShowSvg>
                </a>
              </span>
            </th>
            <th class="w_200 tc">
              <span>
                租借時間
              </span>
            </th>
            <th class="min_w_120 tc">
              <span>
                租借目的
              </span>
            </th>
            <th class="min_w_200">
              <span>
                備註
              </span>
            </th>
            <th class="sort w_100">
              <span>
                簽核狀態
                <a
                  href="javascript:;"
                  class="sort"
                  @click="sort('rentStatusName', $event)"
                >
                  <ShowSvg name="sort"></ShowSvg>
                </a>
              </span>
            </th>
            <th v-if="showToolBtnBox">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, id) in resultMeetingList.infos" :key="id">
            <td data-name="會議室名稱" class="tc">{{ item.meetingRoomName }}</td>
            <td data-name="租借日期" class="tc c_main">
              {{
                `${dateFactory.dateFormatWithZero(
                  new Date(item.rentEndTime)
                )}`
              }}
            </td>
            <td data-name="租借時間" class="tc">
              {{
                `${dateFactory.timeFormatWithZeroDeleteSec(
                  new Date(item.rentStartTime)
                )} - ${dateFactory.timeFormatWithZeroDeleteSec(
                  new Date(item.rentEndTime)
                )}`
              }}
            </td>
            <td data-name="租借目的" class="tc">{{ item.rentPurposeName }}</td>
            <td data-name="備註">{{ item.applyRemark }}</td>
            <td
              data-name="簽核狀態"
              :class="{
                c_main : item.rentStatusName === '同意',
                c_red : item.rentStatusName === '駁回',
                }"
            >
            {{ item.rentStatusName }}</td>
            <td
              class="from_tools"
              :class="`c${amount_list[id]}`"
              v-if="showToolBtnBox"
            >
              <div class="from_tools_box free_amount" ref="free_amount">
                <router-link
                  :to="{
                    name: 'MeetingView',
                    params: {
                      itemId: item.rentMeetingRoomApplyId,
                    },
                  }"
                  v-if="routeLimit?.isRead"
                  class="td_green"
                >
                  <ShowSvg name="detail"></ShowSvg>
                  檢視
                </router-link>
                <a
                  v-if="routeLimit.isRead == true &&
                  routeLimit?.isRead &&
                  item.rentStatusName === '申請中'"
                  href="javascript:;"
                  class="td_red"
                  @click="showLightBox('cancel', item.rentMeetingRoomApplyId)"
                >
                  <ShowSvg name="remove" />
                  租借取消
                </a>
                <a
                  v-if="routeLimit.isUpdate == true &&
                  routeLimit?.isUpdate &&
                  item.rentStatusName === '同意' &&
                  item.cancelStatusName ===''"
                  href="javascript:;"
                  class="td_gray"
                  @click="showLightBox('reject', item.rentMeetingRoomApplyId)"
                >
                  <ShowSvg name="cancel" />
                  租借註銷
                </a>
                <router-link
                  :to="{
                    name: 'MeetingView',
                    params: {
                      itemId: item.rentMeetingRoomApplyId,
                      cancelId: item.cancelRentMeetingRoomApplyId,
                    },
                  }"
                  v-if="routeLimit?.isRead &&
                  item.cancelStatusName"
                  class="td_green"
                >
                  <ShowSvg name="cancel" />
                  註銷檢視
                </router-link>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-if="resultMeetingList.infos?.length === 0" class="noDataText"></div>
    <Pagination
      v-if="resultMeetingList.totalCount > 0"
      :currentPage="paramGet.currentPage"
      :pageSize="paramGet.pageSize"
      :totalCount="resultMeetingList.totalCount"
      @pageChange="pageChange"
      @pageSizeChange="pageSizeChange"
    />
  </div>
</template>
<style lang="scss" scoped>
@use "@/assets/scss/parameter" as *;

:deep(.n-input) {
  @include rwd1023 {
    height: 45px;
    border-radius: 4px;
  }
  padding-left: 0;
}
</style>