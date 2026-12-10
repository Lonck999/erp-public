<script setup>
import UserInformation from "@/components/UserInformation.vue";
import ShowSvg from "@/components/ShowSvg.vue";
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/src/VueDatePicker/style/main.scss";
import { routeInfo } from "@/assets/js/common";
import { ref, computed, onMounted, onUnmounted } from "vue";
import { useStoreMeetingRoom } from "@/store/meetingRoom";
import { storeToRefs } from "pinia";
import { format, dateFactory } from "@/assets/js/common.js";
import LightBox from "@/components/LightBox.vue";
import Pagination from "@/components/Pagination.vue";
import { useRouter } from "vue-router";

// out title
defineProps({
  title: String,
});

let userData = null;
const store = useStoreMeetingRoom();
const {
  initMeetingRoomParam,
  actionGetMeetingRoomList,
  actionPostMeetingRoomStatus,
} = store;
const {
  param_getMeetingRoomList : paramGet,
  resultMeetingRoomList,
} = storeToRefs(store);

const router = useRouter();

// 動態 c${ 1 ~ 4 } class 加入
const free_amount = ref();
const amount_list = ref([]);
function countFreeAmount(refBind, list) {
  refBind?.map((item) => list.push(item.children.length));
}

onUnmounted(() => {
  // 該事件在跳轉時執行
  const whitelist = ["MeetingRoomList", "MeetingRoomAdd", "MeetingRoomView", "MeetingRoomEdit"];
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

  initMeetingRoomParam();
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
    
    // 讀取排序紀錄
    if (sessionStorage.getItem("sortData")) {
        const nowSortArray = JSON.parse(sessionStorage.getItem("sortData"));
        document
          .querySelector(
              `tr:has(th.sort) th:nth-child(${nowSortArray.index + 1}) span a`
            )
            .classList.add(nowSortArray.className);
        }
      }
      
  await actionGetMeetingRoomList();
  
  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
});

// 變更會議室啟用/停用狀態
const putStatus = async (id) => {
  await actionPostMeetingRoomStatus(id);
  await actionGetMeetingRoomList();
}

// 篩選結果
const changeStatus = async () => {
  document.querySelector("body").classList.add("loading");
  await actionGetMeetingRoomList();
  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
}

// 分頁相關
const pageChange = async (goToPage) => {
  paramGet.value.currentPage = goToPage;
  await actionGetMeetingRoomList();
};

const pageSizeChange = async (pageSize) => {
  paramGet.value.pageSize = pageSize;
  paramGet.value.currentPage = 1;
  await actionGetMeetingRoomList();
};

// 排序相關
const sort = async (name, event) => {
  document.querySelector("body").classList.add("loading");
  const domClear = () => {
    document.querySelectorAll(".sort").forEach((el) => {
      el.classList.remove("sort_up");
      el.classList.remove("sort_down");
    });
  };

  paramGet.value.orderBy = name;

  // 切換排序方式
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

  await actionGetMeetingRoomList();

  // 設置sessionStorage來保存排序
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
  routeInfo.value.find((item) => item.menuName === "MeetingRoomList")
);

const showToolBtnBox = computed(() =>
    routeLimit.value.isRead ||
    routeLimit.value.isUpdate ||
    routeLimit.value.isDelete
);

</script>

<template>
  <div class="content_box">
    <UserInformation />
    <p class="out_title">{{ title }}</p>
    <div class="tool_box many_box">
      <div class="search_box">
        <div class="select_box mobile_50">
          <label class="select_main">
            <select
              required
              v-model="paramGet.status"
              @change="changeStatus"
            >
              <option :value="null">全部</option>
              <option :value="true">正常</option>
              <option :value="false">停用</option>
            </select>
            <b class="title">狀態</b>
            <ShowSvg name="arrow_b"></ShowSvg>
          </label>
        </div>
      </div>

      <div class="btn_box listUse">
        <router-link
          v-if="routeLimit.isCreate"
          :to="{ name: 'MeetingRoomAdd' }"
          class="btn yellow"
        >
          <img src="@/assets/img/icon/add.svg" />
          新增
        </router-link>
      </div>
    </div>

    <div
      class="table_box"
      :class="{ noDataTable: resultMeetingRoomList.infos?.length == 0 }"
    >
      <table>
        <thead>
          <tr>
            <th class="tc">
              <span>
                會議室名稱
              </span>
            </th>

            <th class="sort w_200">
              <span>
                狀態
                <a
                  href="javascript:;"
                  class="sort"
                  @click="sort('status', $event)"
                >
                  <ShowSvg name="sort"></ShowSvg>
                </a>
              </span>
            </th>
            <th class="from_tools" v-if="showToolBtnBox">
              <span> 操作 </span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, id) in resultMeetingRoomList.infos" :key="item.meetingRoomId">
            <td data-name="會議室名稱" class="tc">{{ item.meetingRoomName }}</td>
            <!-- <td
              data-name="狀態"
              class="tc"
              :class="item.status ? 'c_main' : 'c_red'"
            >
              {{ item.status === true ? "啟用" : "停用"}}
            </td> -->
            <td data-name="狀態">
              <label
                class="switch_type"
                :class="{ disabled: !routeLimit.isDelete }"
              >
                <input
                  type="checkbox"
                  v-model="item.status"
                  @change="putStatus(item.meetingRoomId)"
                />
                <b><span></span></b>
              </label>
            </td>
            <td
            class="from_tools"
            :class="`c${amount_list[id]}`"
            >
              <div class="from_tools_box free_amount" ref="free_amount">
                <router-link
                  v-if="routeLimit.isRead"
                  :to="{
                    name: 'MeetingRoomView',
                    params: {itemId: item.meetingRoomId}
                  }"
                  class="td_green"
                >
                  <ShowSvg name="detail"></ShowSvg>
                  檢視
                </router-link>
                <router-link
                  v-if="item.status && routeLimit.isUpdate"
                  :to="{
                    name: 'MeetingRoomEdit',
                    params: {itemId: item.meetingRoomId}
                  }"
                  class="td_brown"
                >
                  <ShowSvg name="edit"></ShowSvg>
                  編輯
                </router-link>
                <!-- <a
                  v-if="!item.status && routeLimit?.isDelete"
                  href="javascript:;"
                  class="td_blue"
                  @click="putStatus(item.meetingRoomId)"
                >
                  <ShowSvg name="apply" />
                  啟用
                </a> -->
                <!-- <a
                  v-if="item.status && routeLimit?.isDelete"
                  href="javascript:;"
                  class="td_red"
                  @click="putStatus(item.meetingRoomId)"
                >
                  <ShowSvg name="remove" />
                  停用
                </a> -->
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-if="resultMeetingRoomList.totalCount === 0" class="noDataText"></div>
    <Pagination
      v-if="resultMeetingRoomList.totalCount > 0"
      :currentPage="paramGet.currentPage"
      :pageSize="paramGet.pageSize"
      :totalCount="resultMeetingRoomList.totalCount"
      @pageChange="pageChange"
      @pageSizeChange="pageSizeChange"
    />
  </div>
</template>
<!-- 
<style lang="scss" scoped>
@use "@/assets/scss/parameter" as *;

.datePicker {
  position: relative;
  &.haveVal {
    :deep(.dp__input_icon) {
      display: none;
    }
  }

  :deep(.dp__input_wrap) {
    &:focus {
      border-color: unset;
    }
  }

  :deep(.dp__input) {
    padding: 0.75rem 2rem 0.75rem 1.25rem;
    border: 2px solid $C_GRAY_D1;
    border-radius: 0.5rem;
    font-family: inherit;

    &:focus {
      color: unset;
      border-color: C_GRAY_D1;
      border-width: 2px;
    }

    &:hover {
      border-color: $C_GRAY_D1;
    }
  }

  :deep(.dp__input_icon) {
    left: auto;
    right: 1rem;
    display: flex;
    width: 1.125rem;
    height: 1.125rem;
    color: rgba($C_MAIN_FONT, 0.6);
  }
}
</style> -->
