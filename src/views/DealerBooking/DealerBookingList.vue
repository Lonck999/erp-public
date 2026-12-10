<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import UserInformation from "@/components/UserInformation.vue";
import Pagination from "@/components/Pagination.vue";
import ShowSvg from "@/components/ShowSvg.vue";
import LightBox from "@/components/LightBox.vue";
import { dateFactory } from "@/assets/js/common";
import "@vuepic/vue-datepicker/src/VueDatePicker/style/main.scss";
import { useStoreDealerBooking } from "@/store/dealerBooking";
import { useStoreDealer } from "@/store/dealer";
import { useStoreDropdowns } from "@/store/dropdowns";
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
const store = useStoreDealerBooking();
const storeDealer = useStoreDealer();
const storeDropdowns = useStoreDropdowns();
const router = useRouter();
const extensionLightBoxSwitch = ref(false);

onUnmounted(() => {
  // 該事件在跳轉時執行
  const whitelist = ["DealerBookingList", "DealerBookingView"];
  // 設置白名單，訪問以下的名稱就可以保留搜尋條件
  if (
    whitelist.indexOf(router.options.history.state.current.split("/")[1]) !== -1
  ) {
    // 判斷即將跳轉過去的路由名稱是否有在白名單內
    sessionStorage.setItem(
      "storeData",
      JSON.stringify(store.getDealerBookingParam)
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
  storeDealer.$reset();
  storeDropdowns.$reset();
  storeDealer.getDealerParam.IsPage = false;
  storeDropdowns.dropdownDealerProgressesParam.companyId = 5;
  const storeData = JSON.parse(sessionStorage.getItem("storeData"));
  if (!sessionStorage.getItem("isReload") && storeData) {
    // 沒有"isReload" & storeData有東西的情況下才會執行
    sessionStorage.setItem("isReload", "set");
    // 設置"isReload"，用來判斷是否重新整理過
    store.getDealerBookingParam = storeData;
    searchItem.value.text = storeData.SearchKeyword;
  }
  await Promise.all([
    store.actionGetDealerBookingAsync(),
    storeDealer.actionGetDealerAsync(),
    storeDropdowns.actionGetDropdownDealerProgressesAsync(),
  ]);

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
  store.getDealerBookingParam.SearchKeyword = searchItem.value.text;
  if (!pageChange) {
    store.getDealerBookingParam.CurrentPage = 1;
  }

  await store.actionGetDealerBookingAsync();
  if (store.resultErrorMessage !== "") {
    document.querySelector("body").classList.remove("loading");
    return (remindLightBoxSwitch.value = true);
  }
  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
};

const pageChange = (goToPage) => {
  store.getDealerBookingParam.CurrentPage = goToPage;
  search(true);
};

const pageSizeChange = (pageSize) => {
  store.getDealerBookingParam.PageSize = pageSize;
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

  store.getDealerBookingParam.OrderBy = name;

  if (event.target.classList.contains("sort_down")) {
    domClear();
    event.target.classList.add("sort_up");
    store.getDealerBookingParam.IsDesc = true;
  } else if (event.target.classList.contains("sort_up")) {
    domClear();

    store.getDealerBookingParam.IsDesc = false;
    store.getDealerBookingParam.OrderBy = "";
  } else {
    domClear();
    event.target.classList.add("sort_down");
    store.getDealerBookingParam.IsDesc = false;
  }

  await store.actionGetDealerBookingAsync();
  if (store.resultErrorMessage !== "") {
    document.querySelector("body").classList.remove("loading");
    return (remindLightBoxSwitch.value = true);
  }
  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
};

const extensionEvent = (id) => {
  store.postDealerBookingExtensionParam.dealerBookingId = id;
  extensionLightBoxSwitch.value = true;
};

const submitEvent = async () => {
  document.querySelector("body").classList.add("loading");
  extensionLightBoxSwitch.value = false;
  await store.actionPostDealerBookingExtensionAsync();
  if (store.resultErrorMessage !== "") {
    document.querySelector("body").classList.remove("loading");
    return (remindLightBoxSwitch.value = true);
  }
  await store.actionGetDealerBookingAsync();
  if (store.resultErrorMessage !== "") {
    document.querySelector("body").classList.remove("loading");
    return (remindLightBoxSwitch.value = true);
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
    <LightBox
      :lightBoxSwitch="extensionLightBoxSwitch"
      :small="false"
      :showCloseBtn="true"
      @closeLightBox="extensionLightBoxSwitch = false"
    >
      <div>
        <div class="light_box_title">展延</div>
        <div class="light_form">
          <div class="text_box">
            <label class="text_main">
              <input
                type="number"
                required
                v-model="store.postDealerBookingExtensionParam.extensionDays"
              />
              <b class="title">展延天數</b>
            </label>
          </div>
          <div class="textarea_box full">
            <label>
              <textarea
                as="textarea"
                cols="30"
                rows="10"
                v-model="store.postDealerBookingExtensionParam.extensionRemark"
                maxlength="200"
              ></textarea>
              <b class="title">展延原因 </b>
              <span class="textCount">
                {{
                  store.postDealerBookingExtensionParam.extensionRemark.length
                }}
                / 200
              </span>
            </label>
          </div>
        </div>
      </div>
      <div class="btn_box jcc ffc mt_1d5rem">
        <a
          href="javascript:;"
          class="btn yellow img_w16 l_size"
          :class="{
            disabled:
              store.postDealerBookingExtensionParam.extensionDays <= 0 ||
              !store.postDealerBookingExtensionParam.extensionRemark,
          }"
          @click="submitEvent"
        >
          <ShowSvg name="send" />
          送出
        </a>
      </div>
    </LightBox>

    <div class="tool_box">
      <div class="search_box">
        <div class="select_box mobile_50">
          <label class="select_main">
            <select
              v-model="store.getDealerBookingParam.DealerId"
              required
              @change="search"
            >
              <option :value="null">全部</option>
              <template
                v-for="(data, id) in storeDealer.resultDealerData.infos"
              >
                <option :value="data.dealerId">{{ data.dealerName }}</option>
              </template>
            </select>
            <b class="title">負責經銷商</b>
            <ShowSvg name="arrow_b" />
          </label>
        </div>
        <div class="select_box mobile_50">
          <label class="select_main">
            <select
              v-model="store.getDealerBookingParam.DealerBookingStatusType"
              required
              @change="search"
            >
              <option value="00">全部</option>
              <option value="01">有效期內</option>
              <option value="02">已過期</option>
              <option value="03">已刪除</option>
            </select>
            <b class="title">狀態</b>
            <ShowSvg name="arrow_b" />
          </label>
        </div>
        <div class="select_box">
          <label class="select_main">
            <select
              required
              v-model="store.getDealerBookingParam.DealerProgressId"
              @change="search"
            >
              <option :value="null">全部</option>
              <template
                v-for="(data, id) in storeDropdowns
                  .resultDropdownDealerProgresses.infos"
              >
                <option :value="data.value">{{ data.text }}</option>
              </template>
            </select>
            <b class="title">進度</b>
            <ShowSvg name="arrow_b" />
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input type="text" required v-model.trim="searchItem.text" />
            <b class="title">請輸入客戶名稱或業務關鍵字</b>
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
        noDataTable: store.resultDealerBookingData?.infos?.length == 0,
      }"
    >
      <table>
        <thead>
          <tr>
            <th class="sort w_80">
              <span
                >序號<a
                  href="javascript:;"
                  class="sort"
                  @click="sort('seq', $event)"
                >
                  <ShowSvg name="sort" /></a
              ></span>
            </th>
            <th class="sort w_250">
              <span
                >負責經銷商<a
                  href="javascript:;"
                  class="sort"
                  @click="sort('dealerName', $event)"
                >
                  <ShowSvg name="sort" /></a
              ></span>
            </th>
            <th class="sort w_120">
              <span
                >提名日期<a
                  href="javascript:;"
                  class="sort"
                  @click="sort('bookingDate', $event)"
                >
                  <ShowSvg name="sort" /></a
              ></span>
            </th>
            <th class="sort w_120">
              <span
                >客戶名稱<a
                  href="javascript:;"
                  class="sort"
                  @click="sort('clientName', $event)"
                >
                  <ShowSvg name="sort" /></a
              ></span>
            </th>
            <th class="sort w_120">
              <span
                >客戶統編<a
                  href="javascript:;"
                  class="sort"
                  @click="sort('clientGuiNumber', $event)"
                >
                  <ShowSvg name="sort" /></a
              ></span>
            </th>
            <th class="sort w_120">
              <span
                >接洽人姓名<a
                  href="javascript:;"
                  class="sort"
                  @click="sort('clientContactPerson', $event)"
                >
                  <ShowSvg name="sort" /></a
              ></span>
            </th>
            <th class="sort w_120">
              <span
                >負責業務<a
                  href="javascript:;"
                  class="sort"
                  @click="sort('salesman', $event)"
                >
                  <ShowSvg name="sort" /></a
              ></span>
            </th>
            <th class="sort w_250">
              <span
                >進度<a
                  href="javascript:;"
                  class="sort"
                  @click="sort('dealerProgressId', $event)"
                >
                  <ShowSvg name="sort" /></a
              ></span>
            </th>
            <th class="sort w_120">
              <span
                >有效日期<a
                  href="javascript:;"
                  class="sort"
                  @click="sort('closeDate', $event)"
                >
                  <ShowSvg name="sort" /></a
              ></span>
            </th>
            <th class="sort w_120">
              <span
                >狀態<a
                  href="javascript:;"
                  class="sort"
                  @click="sort('bookingType', $event)"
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
            v-for="(data, id) in store.resultDealerBookingData.infos"
            :key="id"
          >
            <tr>
              <td data-name="序號" class="nowrap tc">
                {{ id + 1 }}
              </td>
              <td data-name="負責經銷商" class="nowrap">
                {{ data.dealerName }}
              </td>
              <td data-name="提名日期">
                {{
                  data.bookingDate
                    ? dateFactory.dateFormatWithZero(new Date(data.bookingDate))
                    : ""
                }}
              </td>
              <td data-name="客戶名稱" class="nowrap">{{ data.clientName }}</td>
              <td data-name="客戶統編">{{ data.clientGuiNumber }}</td>
              <td data-name="接洽人姓名" class="nowrap">
                {{ data.clientContactPerson }}
              </td>
              <td data-name="負責業務" class="nowrap">{{ data.salesman }}</td>
              <td data-name="進度">
                {{
                  storeDropdowns?.resultDropdownDealerProgresses?.infos.find(
                    (item) => item.value === data.dealerProgressId
                  )?.text
                }}
              </td>
              <td data-name="有效日期">
                {{
                  data.closeDate
                    ? dateFactory.dateFormatWithZero(new Date(data.closeDate))
                    : ""
                }}
              </td>
              <td data-name="狀態">
                {{ data.bookingType }}
              </td>
              <td class="from_tools flex_nowrap" :class="`c${amount_list[id]}`">
                <div class="from_tools_box free_amount" ref="free_amount">
                  <router-link
                    :to="{
                      name: 'DealerBookingView',
                      params: {
                        dealerBookingId: data.dealerBookingId,
                      },
                    }"
                    class="td_green"
                  >
                    <ShowSvg name="detail"></ShowSvg>
                    檢視
                  </router-link>
                  <a
                    href="javascript:;"
                    @click="extensionEvent(data.dealerBookingId)"
                    class="td_brown"
                  >
                    <ShowSvg name="edit"></ShowSvg>
                    展延
                  </a>
                </div>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>
    <div
      v-if="store.resultDealerBookingData.infos?.length === 0"
      class="noDataText"
    ></div>

    <Pagination
      v-if="store.resultDealerBookingData?.totalCount > 0"
      :currentPage="store.getDealerBookingParam.CurrentPage"
      :pageSize="store.getDealerBookingParam.PageSize"
      :totalCount="store.resultDealerBookingData?.totalCount"
      @pageChange="pageChange"
      @pageSizeChange="pageSizeChange"
    />
  </div>
</template>
