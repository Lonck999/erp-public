<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import UserInformation from "@/components/UserInformation.vue";
import Pagination from "@/components/Pagination.vue";
import ShowSvg from "@/components/ShowSvg.vue";
import LightBox from "@/components/LightBox.vue";
import { computed } from "@vue/reactivity";
import { routeInfo, dateFactory } from "@/assets/js/common";
import "@vuepic/vue-datepicker/src/VueDatePicker/style/main.scss";
import { format } from "@/assets/js/common.js";
import { useStoreDealer } from "@/store/dealer";
import { useRouter } from "vue-router";
import { isNumber } from "@vueuse/core";

const props = defineProps({
  title: {
    type: String,
  },
});

const lightBoxSwitch = ref(false);
const remindLightBoxSwitch = ref(false);
const searchItem = ref({
  text: "",
});
const store = useStoreDealer();
const router = useRouter();
const isStop = ref(false);

onUnmounted(() => {
  // 該事件在跳轉時執行
  const whitelist = [
    "DealerManagementList",
    "DealerManagementEdit",
    "DealerManagementAdd",
    "ContractManagementList",
    "ContractManagementEdit",
    "ContractManagementAdd",
  ];
  // 設置白名單，訪問以下的名稱就可以保留搜尋條件
  if (
    whitelist.indexOf(router.options.history.state.current.split("/")[1]) !== -1
  ) {
    // 判斷即將跳轉過去的路由名稱是否有在白名單內
    sessionStorage.setItem("storeData", JSON.stringify(store.getDealerParam));
    // 設置sessionStorage(網頁關掉之後就會自己消失的localStorage)
  } else {
    sessionStorage.removeItem("storeData");
    // 跳轉到非白名單的頁面，移除儲存的搜尋條件
  }
  sessionStorage.removeItem("isReload");
  // 只要畫面一跳轉"isReload"就會被拿掉，重新整理不會觸發這件事
});

onMounted(async () => {
  document.querySelector("body").classList.add("loading");
  store.$reset();
  const storeData = JSON.parse(sessionStorage.getItem("storeData"));
  if (!sessionStorage.getItem("isReload") && storeData) {
    // 沒有"isReload" & storeData有東西的情況下才會執行
    sessionStorage.setItem("isReload", "set");
    // 設置"isReload"，用來判斷是否重新整理過
    store.getDealerParam = storeData;
    searchItem.value.text = storeData.SearchKeyword;
  }
  await store.actionGetDealerAsync();
  if (store.resultErrorMessage !== "") {
    document.querySelector("body").classList.remove("loading");
    return (remindLightBoxSwitch.value = true);
  }
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
});

// 動態 c${ 1 ~ 4 } class 加入
const free_amount = ref();
const amount_list = ref([]);
function countFreeAmount(refBind, list) {
  refBind?.map((item) => list.push(item.children.length));
}

const search = async (pageChange) => {
  document.querySelector("body").classList.add("loading");
  store.getDealerParam.SearchKeyword = searchItem.value.text;
  if (!pageChange) {
    store.getDealerParam.CurrentPage = 1;
  }

  await store.actionGetDealerAsync();
  if (store.resultErrorMessage !== "") {
    document.querySelector("body").classList.remove("loading");
    return (remindLightBoxSwitch.value = true);
  }
  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
};

const pageChange = (goToPage) => {
  store.getDealerParam.CurrentPage = goToPage;
  search(true);
};

const pageSizeChange = (pageSize) => {
  store.getDealerParam.PageSize = pageSize;
  search();
};

// sort -------
const sort = async (name, event) => {
  document.querySelector("body").classList.add("loading");
  const domClear = () => {
    document.querySelectorAll(".sort").forEach((e) => {
      e.classList.remove("sort_up");
      e.classList.remove("sort_down");
    });
  };

  store.getDealerParam.OrderBy = name;

  if (event.target.classList.contains("sort_down")) {
    domClear();
    event.target.classList.add("sort_up");
    store.getDealerParam.IsDesc = true;
  } else if (event.target.classList.contains("sort_up")) {
    domClear();

    store.getDealerParam.IsDesc = false;
    store.getDealerParam.OrderBy = "";
  } else {
    domClear();
    event.target.classList.add("sort_down");
    store.getDealerParam.IsDesc = false;
  }

  await store.actionGetDealerAsync();
  if (store.resultErrorMessage !== "") {
    document.querySelector("body").classList.remove("loading");
    return (remindLightBoxSwitch.value = true);
  }
  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
};

const removeEvent = async (id, status) => {
  store.deleteDealerParam.dealerId = id;
  lightBoxSwitch.value = true;
  isStop.value = status;
};

const removeEventAsync = async () => {
  lightBoxSwitch.value = false;
  document.querySelector("body").classList.add("loading");
  await store.actionDeleteDealerAsync();
  if (store.resultErrorMessage !== "") {
    document.querySelector("body").classList.remove("loading");
    return (remindLightBoxSwitch.value = true);
  } else {
    await store.actionGetDealerAsync();
    if (store.resultErrorMessage !== "") {
      document.querySelector("body").classList.remove("loading");
      return (remindLightBoxSwitch.value = true);
    }
  }
  document.querySelector("body").classList.remove("loading");
};
</script>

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
        是否{{ isStop ? "停用" : "啟用" }}此經銷商資料?
      </div>
      <div class="btn_box jcc">
        <button class="btn yellow l_size" @click="removeEventAsync()">
          是
        </button>
        <button class="btn gray l_size" @click="lightBoxSwitch = false">
          否
        </button>
      </div>
    </LightBox>

    <LightBox :lightBoxSwitch="remindLightBoxSwitch" :small="true">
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
          @click="remindLightBoxSwitch = false"
        >
          關閉
        </a>
      </div>
    </LightBox>

    <div class="tool_box">
      <div class="search_box">
        <div class="text_box">
          <label class="text_main">
            <input type="text" required v-model.trim="searchItem.text" />
            <b class="title">請輸入關鍵字</b>
          </label>
        </div>
        <a href="javascript:;" class="btn search" @click="search">
          <img src="@/assets/img/icon/search.svg" />
          搜尋
        </a>
      </div>
      <div class="btn_box listUse">
        <router-link :to="{ name: 'DealerManagementAdd' }" class="btn yellow">
          <img src="@/assets/img/icon/add.svg" />
          新增
        </router-link>
      </div>
    </div>

    <div
      class="table_box"
      :class="{ noDataTable: store.resultDealerData?.infos?.length == 0 }"
    >
      <table>
        <thead>
          <tr>
            <th class="sort w_150">
              <span
                >統編<a
                  href="javascript:;"
                  class="sort"
                  @click="sort('guiNumber', $event)"
                >
                  <ShowSvg name="sort" /></a
              ></span>
            </th>
            <th class="sort w_250">
              <span
                >公司名稱<a
                  href="javascript:;"
                  class="sort"
                  @click="sort('dealerName', $event)"
                >
                  <ShowSvg name="sort" /></a
              ></span>
            </th>
            <th class="sort w_120">
              <span
                >合約起日<a
                  href="javascript:;"
                  class="sort"
                  @click="sort('contractStartDate', $event)"
                >
                  <ShowSvg name="sort" /></a
              ></span>
            </th>
            <th class="sort w_120">
              <span
                >合約迄日<a
                  href="javascript:;"
                  class="sort"
                  @click="sort('contractEndDate', $event)"
                >
                  <ShowSvg name="sort" /></a
              ></span>
            </th>
            <th class="sort w_120">
              <span
                >合約台數<a
                  href="javascript:;"
                  class="sort"
                  @click="sort('dealerContractGoals', $event)"
                >
                  <ShowSvg name="sort" /></a
              ></span>
            </th>
            <th class="w_120">
              已達成台數
            </th>
            <th class="from_tools">
              <span>操作</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <template
            v-for="(data, id) in store.resultDealerData.infos"
            :key="id"
          >
            <tr>
              <td data-name="統編" class="nowrap">{{ data.guiNumber }}</td>
              <td data-name="公司名稱" class="nowrap">{{ data.dealerName }}</td>
              <td data-name="合約起日">
                {{
                  data.contractStartDate
                    ? dateFactory.dateFormatWithZero(
                        new Date(data.contractStartDate)
                      )
                    : ""
                }}
              </td>
              <td data-name="合約迄日">
                {{
                  data.contractEndDate
                    ? dateFactory.dateFormatWithZero(
                        new Date(data.contractEndDate)
                      )
                    : ""
                }}
              </td>
              <td data-name="合約台數">
                {{
                  data?.dealerContractGoals?.length > 0
                    ? data?.dealerContractGoals?.reduce(
                        (sum, item) => sum + (item.isMain? item.goals:0),
                        0
                      )
                    : null
                }}
              </td>
              <td data-name="已達成台數">
                {{
                  data?.dealerContractGoals?.length > 0
                    ? data?.dealerContractGoals?.reduce(
                        (sum, item) => sum + (item.isMain? item.soldTotalCount:0),
                        0
                      )
                    : null
                }}
              </td>
              <td class="from_tools flex_nowrap" :class="`c${amount_list[id]}`">
                <div class="from_tools_box free_amount" ref="free_amount">
                  <router-link
                    v-if="data.status"
                    :to="{
                      name: 'ContractManagementList',
                      params: {
                        dealerId: data.dealerId,
                      },
                    }"
                    class="td_blue"
                  >
                    <ShowSvg name="apply" />
                    合約管理
                  </router-link>
                  <router-link
                    v-if="data.status"
                    :to="{
                      name: 'DealerManagementEdit',
                      params: {
                        dealerId: data.dealerId,
                      },
                    }"
                    class="td_brown"
                  >
                    <ShowSvg name="edit" />
                    編輯
                  </router-link>
                  <a
                    v-if="data.status"
                    href="javascript:;"
                    class="td_red"
                    @click="removeEvent(data.dealerId, data.status)"
                  >
                    <ShowSvg name="remove" />
                    停用
                  </a>
                  <a
                    v-if="!data.status"
                    href="javascript:;"
                    class="td_green"
                    @click="removeEvent(data.dealerId, data.status)"
                  >
                    <ShowSvg name="apply" />
                    啟用
                  </a>
                </div>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>
    <div
      v-if="store.resultDealerData.infos?.length === 0"
      class="noDataText"
    ></div>

    <Pagination
      v-if="store.resultDealerData?.totalCount > 0"
      :currentPage="store.getDealerParam.CurrentPage"
      :pageSize="store.getDealerParam.PageSize"
      :totalCount="store.resultDealerData?.totalCount"
      @pageChange="pageChange"
      @pageSizeChange="pageSizeChange"
    />
  </div>
</template>
