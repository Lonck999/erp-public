<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import UserInformation from "@/components/UserInformation.vue";
import Pagination from "@/components/Pagination.vue";
import ShowSvg from "@/components/ShowSvg.vue";
import LightBox from "@/components/LightBox.vue";
import { dateFactory } from "@/assets/js/common";
import "@vuepic/vue-datepicker/src/VueDatePicker/style/main.scss";
import { useStoreDealerWorkflow } from "@/store/dealerWorkflow";
import { useRouter } from "vue-router";

const props = defineProps({
  title: {
    type: String,
  },
});

const remindLightBoxSwitch = ref(false);
const searchItem = ref({
  text: "",
});
const store = useStoreDealerWorkflow();
const router = useRouter();

onUnmounted(() => {
  // 該事件在跳轉時執行
  const whitelist = ["DealerWorkflowList", "DealerWorkflowEdit"];
  // 設置白名單，訪問以下的名稱就可以保留搜尋條件
  if (
    whitelist.indexOf(router.options.history.state.current.split("/")[1]) !== -1
  ) {
    // 判斷即將跳轉過去的路由名稱是否有在白名單內
    sessionStorage.setItem(
      "storeData",
      JSON.stringify(store.getDealerWorkflowParam)
    );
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
    store.getDealerWorkflowParam = storeData;
    searchItem.value.text = storeData.SearchKeyword;
  }

  await Promise.all([store.actionGetDealerWorkflowAsync()]);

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
  store.getDealerWorkflowParam.SearchKeyword = searchItem.value.text;
  if (!pageChange) {
    store.getDealerWorkflowParam.CurrentPage = 1;
  }

  await store.actionGetDealerWorkflowAsync();
  if (store.resultErrorMessage !== "") {
    document.querySelector("body").classList.remove("loading");
    return (remindLightBoxSwitch.value = true);
  }
  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
};

const pageChange = (goToPage) => {
  store.getDealerWorkflowParam.CurrentPage = goToPage;
  search(true);
};

const pageSizeChange = (pageSize) => {
  store.getDealerWorkflowParam.PageSize = pageSize;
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

  store.getDealerWorkflowParam.OrderBy = name;

  if (event.target.classList.contains("sort_down")) {
    domClear();
    event.target.classList.add("sort_up");
    store.getDealerWorkflowParam.IsDesc = true;
  } else if (event.target.classList.contains("sort_up")) {
    domClear();

    store.getDealerWorkflowParam.IsDesc = false;
    store.getDealerWorkflowParam.OrderBy = "";
  } else {
    domClear();
    event.target.classList.add("sort_down");
    store.getDealerWorkflowParam.IsDesc = false;
  }

  await store.actionGetDealerWorkflowAsync();
  if (store.resultErrorMessage !== "") {
    document.querySelector("body").classList.remove("loading");
    return (remindLightBoxSwitch.value = true);
  }
  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
};
</script>

<template>
  <div class="content_box">
    <UserInformation />
    <p class="out_title">{{ title }}</p>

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
        <div class="select_box mobile_50">
          <label class="select_main">
            <select
              required
              v-model="store.getDealerWorkflowParam.DealerWorkflowType"
              @change="search"
            >
              <option :value="null" disabled>請選擇</option>
              <option value="">全部</option>
              <option value="01">跨區名單</option>
              <option value="02">原廠支援業務</option>
              <option value="03">預約體驗場地</option>
            </select>
            <b class="title">表單類型</b>
            <ShowSvg name="arrow_b"></ShowSvg>
          </label>
        </div>
        <div class="select_box mobile_50">
          <label class="select_main">
            <select
              required
              v-model="store.getDealerWorkflowParam.ReviewResult"
              @change="search"
            >
              <option :value="null" disabled>請選擇</option>
              <option value="">全部</option>
              <option value="01">申請中</option>
              <option value="02">同意</option>
              <option value="03">駁回</option>
            </select>
            <b class="title">狀態</b>
            <ShowSvg name="arrow_b"></ShowSvg>
          </label>
        </div>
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
    </div>

    <div
      class="table_box scroll"
      :class="{
        noDataTable: store.resultDealerWorkflowData?.infos?.length == 0,
      }"
    >
      <table>
        <thead>
          <tr>
            <th class="sort w_120">
              <span
                >申請日期<a
                  href="javascript:;"
                  class="sort"
                  @click="sort('applyDate', $event)"
                >
                  <ShowSvg name="sort" /></a
              ></span>
            </th>
            <th class="sort w_250">
              <span
                >經銷商名<a
                  href="javascript:;"
                  class="sort"
                  @click="sort('dealerName', $event)"
                >
                  <ShowSvg name="sort" /></a
              ></span>
            </th>
            <th class="sort w_250">
              <span
                >客戶名稱<a
                  href="javascript:;"
                  class="sort"
                  @click="sort('clientName', $event)"
                >
                  <ShowSvg name="sort" /></a
              ></span>
            </th>
            <th class="sort w_150">
              <span
                >統編<a
                  href="javascript:;"
                  class="sort"
                  @click="sort('clientGuiNumber', $event)"
                >
                  <ShowSvg name="sort" /></a
              ></span>
            </th>
            <th class="sort w_120">申請項目</th>
            <th class="sort w_120 tc">申請狀態</th>
            <th class="from_tools">
              <span>操作</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <template
            v-for="(data, id) in store.resultDealerWorkflowData?.infos"
            :key="id"
          >
            <tr>
              <td data-name="申請日期">
                {{
                  data.applyDate
                    ? dateFactory.dateFormatWithZero(new Date(data.applyDate))
                    : ""
                }}
              </td>
              <td data-name="經銷商名" class="nowrap">{{ data.dealerName }}</td>
              <td data-name="客戶名稱" class="nowrap">{{ data.clientName }}</td>
              <td data-name="統編" class="nowrap">
                {{ data.clientGuiNumber }}
              </td>
              <td data-name="申請項目">{{ data.dealerWorkflowTypeName }}</td>
              <td
                data-name="申請狀態"
                class="tc"
                :class="{
                  c_green: data.reviewResult === '02',
                  c_red: data.reviewResult === '03',
                }"
              >
                {{ data.reviewResultName }}
              </td>
              <td class="from_tools flex_nowrap" :class="`c${amount_list[id]}`">
                <div class="from_tools_box free_amount" ref="free_amount">
                  <template v-if="data.dealerWorkflowType === '01'">
                    <router-link
                      :to="{
                        name: 'DealerWorkflowEdit',
                        params: {
                          type: data.dealerWorkflowType,
                          apiId: data.dealerCrossregionBookingApplyId,
                        },
                      }"
                      class="td_brown"
                    >
                      <ShowSvg name="apply" />
                      審查
                    </router-link>
                  </template>
                  <template v-if="data.dealerWorkflowType === '02'">
                    <router-link
                      :to="{
                        name: 'DealerWorkflowEdit',
                        params: {
                          type: data.dealerWorkflowType,
                          apiId: data.dealerSupportApplyId,
                        },
                      }"
                      class="td_brown"
                    >
                      <ShowSvg name="apply" />
                      審查
                    </router-link>
                  </template>
                  <template v-if="data.dealerWorkflowType === '03'">
                    <router-link
                      :to="{
                        name: 'DealerWorkflowEdit',
                        params: {
                          type: data.dealerWorkflowType,
                          apiId: data.dealerPlaceApplyId,
                        },
                      }"
                      class="td_brown"
                    >
                      <ShowSvg name="apply" />
                      審查
                    </router-link>
                  </template>
                </div>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>
    <div
      v-if="store.resultDealerWorkflowData?.infos?.length === 0"
      class="noDataText"
    ></div>

    <Pagination
      v-if="store.resultDealerWorkflowData?.totalCount > 0"
      :currentPage="store.getDealerWorkflowParam.CurrentPage"
      :pageSize="store.getDealerWorkflowParam.PageSize"
      :totalCount="store.resultDealerWorkflowData?.totalCount"
      @pageChange="pageChange"
      @pageSizeChange="pageSizeChange"
    />
  </div>
</template>
