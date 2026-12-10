<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import UserInformation from "@/components/UserInformation.vue";
import Pagination from "@/components/Pagination.vue";
import ShowSvg from "@/components/ShowSvg.vue";
import LightBox from "@/components/LightBox.vue";
import { dateFactory } from "@/assets/js/common";
import "@vuepic/vue-datepicker/src/VueDatePicker/style/main.scss";
import { useStoreDealerDownload } from "@/store/dealerDownload";
import { useStoreDropdowns } from "@/store/dropdowns";
import { useRouter } from "vue-router";

const props = defineProps({
  title: {
    type: String,
  },
});

const remindLightBoxSwitch = ref(false);
const lightBoxSwitch = ref(false);
const searchItem = ref({
  text: "",
});
const store = useStoreDealerDownload();
const storeDropdowns = useStoreDropdowns();
const router = useRouter();

onUnmounted(() => {
  // 該事件在跳轉時執行
  const whitelist = [
    "DealerDownloadList",
    "DealerDownloadAdd",
    "DealerDownloadEdit",
  ];
  // 設置白名單，訪問以下的名稱就可以保留搜尋條件
  if (
    whitelist.indexOf(router.options.history.state.current.split("/")[1]) !== -1
  ) {
    // 判斷即將跳轉過去的路由名稱是否有在白名單內
    sessionStorage.setItem(
      "storeData",
      JSON.stringify(store.getDealerDownloadParam)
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
  storeDropdowns.$reset();
  const storeData = JSON.parse(sessionStorage.getItem("storeData"));
  if (!sessionStorage.getItem("isReload") && storeData) {
    // 沒有"isReload" & storeData有東西的情況下才會執行
    sessionStorage.setItem("isReload", "set");
    // 設置"isReload"，用來判斷是否重新整理過
    store.getDealerDownloadParam = storeData;
    searchItem.value.text = storeData.SearchKeyword;
  }
  
  storeDropdowns.dropdownDealerDownloadTypesParam.companyId = 5
  await Promise.all([store.actionGetDealerDownloadAsync(), storeDropdowns.actionGetDealerDownloadTypesAsync()]);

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
  store.getDealerDownloadParam.SearchKeyword = searchItem.value.text;
  if (!pageChange) {
    store.getDealerDownloadParam.CurrentPage = 1;
  }

  await store.actionGetDealerDownloadAsync();
  if (store.resultErrorMessage !== "") {
    document.querySelector("body").classList.remove("loading");
    return (remindLightBoxSwitch.value = true);
  }
  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
};

const pageChange = (goToPage) => {
  store.getDealerDownloadParam.CurrentPage = goToPage;
  search(true);
};

const pageSizeChange = (pageSize) => {
  store.getDealerDownloadParam.PageSize = pageSize;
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

  store.getDealerDownloadParam.OrderBy = name;

  if (event.target.classList.contains("sort_down")) {
    domClear();
    event.target.classList.add("sort_up");
    store.getDealerDownloadParam.IsDesc = true;
  } else if (event.target.classList.contains("sort_up")) {
    domClear();

    store.getDealerDownloadParam.IsDesc = false;
    store.getDealerDownloadParam.OrderBy = "";
  } else {
    domClear();
    event.target.classList.add("sort_down");
    store.getDealerDownloadParam.IsDesc = false;
  }

  await store.actionGetDealerDownloadAsync();
  if (store.resultErrorMessage !== "") {
    document.querySelector("body").classList.remove("loading");
    return (remindLightBoxSwitch.value = true);
  }
  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
};

const removeEvent = async (id) => {
  store.deleteSingleDealerDownloadParam.dealerDownloadId = id;
  lightBoxSwitch.value = true;
};

const removeEventAsync = async () => {
  lightBoxSwitch.value = false;
  document.querySelector("body").classList.add("loading");
  await store.actionDeleteDealerDownloadAsync();
  if (store.resultErrorMessage !== "") {
    document.querySelector("body").classList.remove("loading");
    return (remindLightBoxSwitch.value = true);
  } else {
    await store.actionGetDealerDownloadAsync();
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

    <LightBox :lightBoxSwitch="lightBoxSwitch" :small="true">
      <div class="light_remind_text">
        <div class="remind_img">
          <img src="@/assets/img/clock/error.svg" class="bg" />
          <img src="@/assets/img/clock/error_in.svg" class="mark" />
        </div>
        是否要刪除資料?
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

    <div class="tool_box">
      <div class="search_box">
        <div class="select_box mobile_50">
          <label class="select_main">
            <select
              required
              @change="search"
              v-model="store.getDealerDownloadParam.DealerDownloadTypeId"
            >
              <option :value="null">全部</option>
              <template v-for="(data,id) in storeDropdowns.resultDropdownDealerDownloadTypes.infos" :key="id">
                <option :value="data.value">{{ data.text }}</option>
              </template>
            </select>
            <b class="title">類別</b>
            <ShowSvg name="arrow_b" />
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
      <div class="btn_box listUse">
        <router-link :to="{ name: 'DealerDownloadAdd' }" class="btn yellow">
          <img src="@/assets/img/icon/add.svg" />
          新增
        </router-link>
      </div>
    </div>

    <div
      class="table_box"
      :class="{
        noDataTable: store.resultDealerDownloadData?.infos?.length == 0,
      }"
    >
      <table>
        <thead>
          <tr>
            <th class="sort">
              <span
                >標題<a
                  href="javascript:;"
                  class="sort"
                  @click="sort('dealerDownloadTitle', $event)"
                >
                  <ShowSvg name="sort" /></a
              ></span>
            </th>
            <th class="sort w_150">
              類別
            </th>
            <th class="sort w_120">
              <span
                >上線日期<a
                  href="javascript:;"
                  class="sort"
                  @click="sort('startDate', $event)"
                >
                  <ShowSvg name="sort" /></a
              ></span>
            </th>
            <th class="from_tools">
              <span>操作</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <template
            v-for="(data, id) in store.resultDealerDownloadData?.infos"
            :key="id"
          >
            <tr>
              <td data-name="標題">{{ data.dealerDownloadTitle }}</td>
              <td data-name="類別">{{ data.dealerDownloadTypeName }}</td>
              <td data-name="上線日期">
                {{
                  data.startDate
                    ? dateFactory.dateFormatWithZero(new Date(data.startDate))
                    : ""
                }}
              </td>

              <td class="from_tools flex_nowrap" :class="`c${amount_list[id]}`">
                <div class="from_tools_box free_amount" ref="free_amount">
                  <router-link
                    :to="{
                      name: 'DealerDownloadEdit',
                      params: {
                        dealerDownloadId: data.dealerDownloadId
                      }
                    }"
                    class="td_brown"
                  >
                    <ShowSvg name="edit" />
                    編輯
                  </router-link>
                  <a
                    href="javascript:;"
                    class="td_red"
                    @click="removeEvent(data.dealerDownloadId)"
                  >
                    <ShowSvg name="remove" />
                    刪除
                  </a>
                </div>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>
    <div
      v-if="store.resultDealerDownloadData?.infos?.length === 0"
      class="noDataText"
    ></div>

    <Pagination
      v-if="store.resultDealerDownloadData?.totalCount > 0"
      :currentPage="store.getDealerDownloadParam.CurrentPage"
      :pageSize="store.getDealerDownloadParam.PageSize"
      :totalCount="store.resultDealerDownloadData?.totalCount"
      @pageChange="pageChange"
      @pageSizeChange="pageSizeChange"
    />
  </div>
</template>
