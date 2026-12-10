<script setup>
import { useRoute, useRouter } from "vue-router";
import UserInformation from "@/components/UserInformation.vue";
import UseSvg from "@/components/ShowSvg.vue";
import { useStoreDealerWorkflow } from "@/store/dealerWorkflow";
import { useStoreDealer } from "@/store/dealer";
import { dateFactory } from "@/assets/js/common";
import { ref, onMounted, onUnmounted } from "vue";
import LightBox from "@/components/LightBox.vue";

const props = defineProps({
  title: {
    type: String,
  },
});

const route = useRoute();
const router = useRouter();
const store = useStoreDealerWorkflow();
const storeDealer = useStoreDealer();
const remindLightBoxSwitch = ref(false);
const reviewResult = ref("02");
const multiples = ref([]);
let multipleValue = ref([]);

onUnmounted(() => {
  // 該事件在跳轉時執行
  const whitelist = ["DealerWorkflowList", "DealerWorkflowEdit"];
  // 設置白名單，訪問以下的名稱就可以保留搜尋條件
  if (
    whitelist.indexOf(router.options.history.state.current.split("/")[1]) === -1
  ) {
    sessionStorage.removeItem("storeData");
    // 跳轉到非白名單的頁面，移除儲存的搜尋條件
  }
});

const render = async () => {
  document.querySelector("body").classList.add("loading");
  store.$reset();
  storeDealer.$reset();

  if (route.params.type === "01") {
    store.getDealerCrossregionBookingApplyParam.DealerCrossregionBookingApplyId =
      parseInt(route.params.apiId);
    await store.actionGetDealerCrossregionBookingApplyAsync();
    reviewResult.value =
      store.resultDealerCrossregionBookingApplyData.info.reviewResult;
    if (
      store.resultDealerCrossregionBookingApplyData.info.reviewResult === "03"
    ) {
      store.postDealerWorkflowParam.reviewRemark =
        store.resultDealerCrossregionBookingApplyData.info.reviewRemark;
    }

    storeDealer.getSingleDealerParam.dealerId =
      store.resultDealerCrossregionBookingApplyData.info.dealerId;
    await storeDealer.actionGetSingleDealerAsync();
    if (storeDealer.resultSingleDealerData.info.dealerCities.length > 0) {
      storeDealer.resultSingleDealerData.info.dealerCities.forEach((item) => {
        multipleValue.value.push(item.cityId);
        multiples.value.push({
          text: item.cityName,
          value: item.cityId,
        });
      });
    }
  } else if (route.params.type === "02") {
    store.getDealerSupportApplyParam.DealerSupportApplyId = parseInt(
      route.params.apiId
    );
    await store.actionGetDealerSupportApplyAsync();
    reviewResult.value = store.resultDealerSupportApplyData.info.reviewResult;
    if (store.resultDealerSupportApplyData.info.reviewResult === "03") {
      store.postDealerWorkflowParam.reviewRemark =
        store.resultDealerSupportApplyData.info.reviewRemark;
    }
  } else {
    store.getDealerPlaceApplyParam.DealerPlaceApplyId = parseInt(
      route.params.apiId
    );
    await store.actionGetDealerPlaceApplyAsync();
    reviewResult.value = store.resultDealerPlaceApplyData.info.reviewResult;
    if (store.resultDealerPlaceApplyData.info.reviewResult === "03") {
      store.postDealerWorkflowParam.reviewRemark =
        store.resultDealerPlaceApplyData.info.reviewRemark;
    }
  }

  if (
    store.resultErrorMessage !== "" ||
    storeDealer.resultErrorMessage !== ""
  ) {
    document.querySelector("body").classList.remove("loading");
    return (remindLightBoxSwitch.value = true);
  }
  document.querySelector("body").classList.remove("loading");
};

onMounted(async () => {
  await render();
});

const submitEvent = async () => {
  document.querySelector("body").classList.add("loading");
  store.postDealerWorkflowParam.applyId = parseInt(route.params.apiId);
  store.postDealerWorkflowParam.reviewResult = reviewResult.value;
  if (reviewResult.value === "02") {
    store.postDealerWorkflowParam.reviewRemark = "";
  }

  if (route.params.type === "01") {
    await store.actionPostReviewDealerCrossregionBookingApplyAsync();
  } else if (route.params.type === "01") {
    await store.actionPostReviewDealerSupportApplyAsync();
  } else {
    await store.actionPostReviewDealerPlaceApplyAsync();
  }

  if (store.resultErrorMessage !== "") {
    document.querySelector("body").classList.remove("loading");
    return (remindLightBoxSwitch.value = true);
  } else {
    router.push({
      name: "DealerWorkflowList",
    });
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
    <div class="content_main" v-if="route?.params?.type === '01'">
      <div class="label_form">
        <div class="text_box fullup">
          <label class="text_main">
            <input
              type="text"
              required
              disabled
              :value="
                store.resultDealerCrossregionBookingApplyData?.info?.dealerName
              "
            />
            <b class="title">經銷商</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              required
              disabled
              :value="
                store.resultDealerCrossregionBookingApplyData?.info?.applyDate
                  ? dateFactory.dateFormatWithZero(
                      new Date(
                        store.resultDealerCrossregionBookingApplyData?.info?.applyDate
                      )
                    )
                  : ''
              "
            />
            <b class="title">申請日期</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input type="text" required disabled value="跨區名單" />
            <b class="title">申請項目</b>
          </label>
        </div>

        <div
          class="select_box multiple_box flow_role fullup"
          :class="{
            focus: multipleValue.length > 0,
            multiple_focus: multipleValue.length <= 0,
          }"
        >
          <label class="select_main">
            <select
              as="select"
              name="cities"
              required
              class="multiple_select"
              disabled
            >
              <option value="" selected disabled>請選擇</option>
            </select>
            <b class="title">合約劃分地區</b>
            <UseSvg name="arrow_b"></UseSvg>
            <div class="multiple">
              <p v-for="(multiple, id) in multiples" :key="id">
                {{ multiple.text }}
              </p>
            </div>
          </label>
        </div>

        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              required
              disabled
              :value="
                store.resultDealerCrossregionBookingApplyData?.info?.clientName
              "
            />
            <b class="title">客戶名稱</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              required
              disabled
              :value="
                store.resultDealerCrossregionBookingApplyData?.info
                  ?.clientGuiNumber
              "
            />
            <b class="title">統編</b>
          </label>
        </div>
        <div class="address_box">
          <div class="select_box sort_show">
            <label class="select_main">
              <input
                type="text"
                required
                disabled
                :value="
                  store.resultDealerCrossregionBookingApplyData?.info
                    ?.clientCityName
                "
              />
              <b class="title">*縣市</b>
              <UseSvg name="arrow_b"></UseSvg>
            </label>
          </div>
          <div class="select_box sort_show">
            <label class="select_main">
              <input
                type="text"
                required
                disabled
                :value="
                  store.resultDealerCrossregionBookingApplyData?.info
                    ?.clienTownName
                "
              />
              <b class="title">*鄉鎮</b>
              <UseSvg name="arrow_b"></UseSvg>
            </label>
          </div>
          <div class="text_box">
            <label class="text_main">
              <input
                type="text"
                required
                disabled
                :value="
                  store.resultDealerCrossregionBookingApplyData?.info
                    ?.clientAddress
                "
              />
              <b class="title">*地址</b>
            </label>
          </div>
        </div>
      </div>
      <p class="moses_line"></p>
      <div class="label_form">
        <div class="radio_box fullup">
          <div class="radio_main mr_1rem">
            <label>
              <input type="radio" value="02" v-model="reviewResult" />
              <b></b>
              同意
            </label>
            <label>
              <input type="radio" value="03" v-model="reviewResult" />
              <b></b>
              駁回
            </label>
          </div>
          <!-- <label class="check_main jcc">
            <input type="checkbox" />
            <b></b>
            <span>名單已被預訂</span>
          </label> -->
        </div>
        <div class="textarea_box fullup" v-if="reviewResult === '03'">
          <label>
            <textarea
              as="textarea"
              cols="30"
              rows="10"
              maxlength="200"
              v-model="store.postDealerWorkflowParam.reviewRemark"
            ></textarea>
            <b class="title">駁回原因 </b>
            <span class="textCount">
              {{ store.postDealerWorkflowParam.reviewRemark?.length }}
              / 200
            </span>
          </label>
        </div>
      </div>
    </div>

    <div class="content_main" v-else-if="route?.params?.type === '02'">
      <div class="label_form">
        <div class="text_box fullup">
          <label class="text_main">
            <input
              type="text"
              required
              disabled
              :value="store.resultDealerSupportApplyData?.info?.dealerName"
            />
            <b class="title">經銷商</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              required
              disabled
              :value="
                store.resultDealerSupportApplyData?.info?.applyDate
                  ? dateFactory.dateFormatWithZero(
                      new Date(
                        store.resultDealerSupportApplyData?.info?.applyDate
                      )
                    )
                  : ''
              "
            />
            <b class="title">申請日期</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input type="text" required disabled value="原廠支援業務" />
            <b class="title">申請項目</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              required
              disabled
              :value="store.resultDealerSupportApplyData?.info?.clientName"
            />
            <b class="title">客戶名稱</b>
          </label>
        </div>
        <div class="address_box">
          <div class="select_box sort_show">
            <label class="select_main">
              <input
                type="text"
                required
                disabled
                :value="
                  store.resultDealerSupportApplyData?.info?.clientCityName
                "
              />
              <b class="title">縣市</b>
              <UseSvg name="arrow_b"></UseSvg>
            </label>
          </div>
          <div class="select_box sort_show">
            <label class="select_main">
              <input
                type="text"
                required
                disabled
                :value="store.resultDealerSupportApplyData?.info?.clienTownName"
              />
              <b class="title">鄉鎮</b>
              <UseSvg name="arrow_b"></UseSvg>
            </label>
          </div>
          <div class="text_box">
            <label class="text_main">
              <input
                type="text"
                required
                disabled
                :value="store.resultDealerSupportApplyData?.info?.clientAddress"
              />
              <b class="title">地址</b>
            </label>
          </div>
        </div>

        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              required
              disabled
              :value="
                store.resultDealerSupportApplyData?.info?.supportDate
                  ? dateFactory.dateFormatWithZero(
                      new Date(
                        store.resultDealerSupportApplyData?.info?.supportDate
                      )
                    )
                  : ''
              "
            />
            <b class="title">支援日期</b>
          </label>
        </div>
        <div class="address_box">
          <div class="select_box sort_show">
            <label class="select_main">
              <input
                type="text"
                required
                disabled
                :value="
                  store.resultDealerSupportApplyData?.info?.supportDateStart
                    ? `${new Date(
                        store.resultDealerSupportApplyData?.info?.supportDateStart
                      ).toLocaleTimeString([], {
                        hour12: false,
                        hour: '2-digit',
                        minute: '2-digit',
                      })}`
                    : ''
                "
              />
              <b class="title">開始時間</b>
            </label>
          </div>
          <div class="select_box sort_show">
            <label class="select_main">
              <input
                type="text"
                required
                disabled
                :value="
                  store.resultDealerSupportApplyData?.info?.supportDateEnd
                    ? `${new Date(
                        store.resultDealerSupportApplyData?.info?.supportDateEnd
                      ).toLocaleTimeString([], {
                        hour12: false,
                        hour: '2-digit',
                        minute: '2-digit',
                      })}`
                    : ''
                "
              />
              <b class="title">結束時間</b>
            </label>
          </div>
        </div>

        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              required
              disabled
              :value="store.resultDealerSupportApplyData?.info?.salesman"
            />
            <b class="title">負責業務</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              required
              disabled
              :value="store.resultDealerSupportApplyData?.info?.salesmanPhone"
            />
            <b class="title">負責業務電話</b>
          </label>
        </div>

        <div class="textarea_box fullup stop_event">
          <label>
            <textarea
              as="textarea"
              cols="30"
              rows="10"
              required
              :value="
                store.resultDealerSupportApplyData?.info?.supportServicesName
              "
            ></textarea>
            <b class="title">需原廠業務提供之服務 </b>
          </label>
        </div>
      </div>
      <p class="moses_line"></p>
      <div class="label_form">
        <div class="radio_box fullup">
          <div class="radio_main">
            <label>
              <input type="radio" value="02" v-model="reviewResult" />
              <b></b>
              同意
            </label>
            <label>
              <input type="radio" value="03" v-model="reviewResult" />
              <b></b>
              駁回
            </label>
          </div>
        </div>
        <div class="textarea_box fullup" v-if="reviewResult === '03'">
          <label>
            <textarea
              as="textarea"
              cols="30"
              rows="10"
              maxlength="200"
              v-model="store.postDealerWorkflowParam.reviewRemark"
            ></textarea>
            <b class="title">駁回原因 </b>
            <span class="textCount">
              {{ store.postDealerWorkflowParam.reviewRemark?.length }}
              / 200
            </span>
          </label>
        </div>
      </div>
    </div>

    <div class="content_main" v-else-if="route?.params?.type === '03'">
      <div class="label_form">
        <div class="text_box fullup">
          <label class="text_main">
            <input
              type="text"
              required
              disabled
              :value="store.resultDealerPlaceApplyData?.info?.dealerName"
            />
            <b class="title">經銷商</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              required
              disabled
              :value="
                store.resultDealerPlaceApplyData?.info?.applyDate
                  ? dateFactory.dateFormatWithZero(
                      new Date(
                        store.resultDealerPlaceApplyData?.info?.applyDate
                      )
                    )
                  : ''
              "
            />
            <b class="title">申請日期</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input type="text" required disabled value="預約體驗場地" />
            <b class="title">申請項目</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              required
              disabled
              :value="store.resultDealerPlaceApplyData?.info?.clientGuiNumber"
            />
            <b class="title">統編</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              required
              disabled
              :value="store.resultDealerPlaceApplyData?.info?.clientName"
            />
            <b class="title">客戶名稱</b>
          </label>
        </div>
        <div class="address_box fullup">
          <div class="select_box sort_show">
            <label class="select_main">
              <input
                type="text"
                required
                disabled
                :value="store.resultDealerPlaceApplyData?.info?.clientCityName"
              />
              <b class="title">縣市</b>
              <UseSvg name="arrow_b"></UseSvg>
            </label>
          </div>
          <div class="select_box sort_show">
            <label class="select_main">
              <input
                type="text"
                required
                disabled
                :value="store.resultDealerPlaceApplyData?.info?.clienTownName"
              />
              <b class="title">鄉鎮</b>
              <UseSvg name="arrow_b"></UseSvg>
            </label>
          </div>
          <div class="text_box">
            <label class="text_main">
              <input
                type="text"
                required
                disabled
                :value="store.resultDealerPlaceApplyData?.info?.clientAddress"
              />
              <b class="title">地址</b>
            </label>
          </div>
        </div>

        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              required
              disabled
              :value="
                store.resultDealerPlaceApplyData?.info?.supportDate
                  ? dateFactory.dateFormatWithZero(
                      new Date(
                        store.resultDealerPlaceApplyData?.info?.supportDate
                      )
                    )
                  : ''
              "
            />
            <b class="title">預約日期</b>
          </label>
        </div>
        <div class="address_box">
          <div class="select_box sort_show">
            <label class="select_main">
              <input
                type="text"
                required
                disabled
                :value="
                  store.resultDealerPlaceApplyData?.info?.supportDateStart
                    ? `${new Date(
                        store.resultDealerPlaceApplyData?.info?.supportDateStart
                      ).toLocaleTimeString([], {
                        hour12: false,
                        hour: '2-digit',
                        minute: '2-digit',
                      })}`
                    : ''
                "
              />
              <b class="title">開始時間</b>
            </label>
          </div>
          <div class="select_box sort_show">
            <label class="select_main">
              <input
                type="text"
                required
                disabled
                :value="
                  store.resultDealerPlaceApplyData?.info?.supportDateEnd
                    ? `${new Date(
                        store.resultDealerPlaceApplyData?.info?.supportDateEnd
                      ).toLocaleTimeString([], {
                        hour12: false,
                        hour: '2-digit',
                        minute: '2-digit',
                      })}`
                    : ''
                "
              />
              <b class="title">結束時間</b>
            </label>
          </div>
        </div>

        <div class="textarea_box fullup stop_event">
          <label>
            <textarea
              as="textarea"
              cols="30"
              rows="10"
              required
              :value="
                store.resultDealerPlaceApplyData?.info?.supportServicesName
              "
            ></textarea>
            <b class="title">體驗項目</b>
          </label>
        </div>

        <div class="textarea_box fullup stop_event">
          <label>
            <textarea
              as="textarea"
              cols="30"
              rows="10"
              required
              :value="store.resultDealerPlaceApplyData?.info?.applyRemark"
            ></textarea>
            <b class="title">備註</b>
          </label>
        </div>
      </div>
      <p class="moses_line"></p>
      <div class="label_form">
        <div class="radio_box fullup">
          <div class="radio_main">
            <label>
              <input type="radio" value="02" v-model="reviewResult" />
              <b></b>
              同意
            </label>
            <label>
              <input type="radio" value="03" v-model="reviewResult" />
              <b></b>
              駁回
            </label>
          </div>
        </div>
        <div class="textarea_box fullup" v-if="reviewResult === '03'">
          <label>
            <textarea
              as="textarea"
              cols="30"
              rows="10"
              maxlength="200"
              v-model="store.postDealerWorkflowParam.reviewRemark"
            ></textarea>
            <b class="title">駁回原因 </b>
            <span class="textCount">
              {{ store.postDealerWorkflowParam.reviewRemark?.length }}
              / 200
            </span>
          </label>
        </div>
      </div>
    </div>

    <div class="btn_box jcc two">
      <button
        class="btn yellow img_w16 l_size"
        @click="submitEvent"
        :class="{ disabled: reviewResult === '01' }"
      >
        <img src="@/assets/img/icon/save.svg" />
        存檔
      </button>
      <a href="javascript:;" class="btn gray l_size" @click="$router.go(-1)">
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </a>
    </div>
  </div>
</template>
