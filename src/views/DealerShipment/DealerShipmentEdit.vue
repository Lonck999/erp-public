<script setup>
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";
import UserInformation from "@/components/UserInformation.vue";
import UseSvg from "@/components/ShowSvg.vue";
import { useStoreDealerShipment } from "@/store/dealerShipment";
import { useStoreDropdowns } from "@/store/dropdowns";
import { useStoreDealer } from "@/store/dealer";
import { ref, onMounted, onUnmounted } from "vue";
import { computed } from "@vue/reactivity";
import { Form, Field } from "vee-validate";
import * as Yup from "yup";
import LightBox from "@/components/LightBox.vue";
import { format, getBase64 } from "@/assets/js/common.js";
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/src/VueDatePicker/style/main.scss";

const props = defineProps({
  title: {
    type: String,
  },
});

const route = useRoute();
const router = useRouter();
const store = useStoreDealerShipment();
const storeDropdowns = useStoreDropdowns();
const storeDealer = useStoreDealer();
const remindLightBoxSwitch = ref(false);
const routerLightBoxSwitch = ref(false);
const successLightBoxSwitch = ref(false);
const seqValue = ref([
  {
    value: "",
  },
]);
const routerStop = ref(true);
const oriData = ref({});
const routerPath = ref("");
const companyProductId = ref(null);

onBeforeRouteLeave((to, from) => {
  routerPath.value = to.fullPath;
  if (routerStop.value) {
    // 按下存檔後這個會false，直接放行
    for (let i in store.resultSingleDealerShipmentData.info) {
      // 用迴圈檢查表單內容，有問題中途會被return中斷，跑完的話就放行
      if (i === "companyProductSeqs") {
        // 檢查序號的數量 & 內容是否有被更動
        for (let j in store.resultSingleDealerShipmentData.info[i]) {
          if (
            store.resultSingleDealerShipmentData.info[i][j].productSeq !==
              seqValue.value[j].value ||
            store.resultSingleDealerShipmentData.info[i].length !==
              seqValue.value.length
          ) {
            routerLightBoxSwitch.value = true;
            return false;
          }
        }
      } else {
        // 檢查表單內容是否有被更動
        if (i in store.putDealerShipmentParam) {
          if (
            store.resultSingleDealerShipmentData.info[i] !==
            store.putDealerShipmentParam[i]
          ) {
            routerLightBoxSwitch.value = true;
            return false;
          }
        }
      }
    }
    return true;
  } else {
    return true;
  }
});

onUnmounted(() => {
  // 該事件在跳轉時執行
  const whitelist = [
    "DealerShipmentList",
    "DealerShipmentEdit",
    "DealerShipmentAdd",
  ];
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
  storeDropdowns.$reset();
  storeDealer.$reset();

  store.getSingleDealerShipmentParam.dealerShipmentId = parseInt(
    route.params.dealerShipmentId
  );
  storeDealer.getDealerParam.IsPage = false;
  storeDropdowns.companyProductsParam.companyId = 5;

  await Promise.all([
    store.actionGetSingleDealerShipmentAsync(),
    storeDropdowns.actionGetCompanyProductsAsync(),
    storeDealer.actionGetDealerAsync(),
  ]);

  seqValue.value = [
    {
      value: "",
    },
  ];

  for (let i in store.resultSingleDealerShipmentData.info) {
    if (i in store.putDealerShipmentParam) {
      if (i === "companyProductSeqs") {
        store.resultSingleDealerShipmentData.info[i].forEach((item, id) => {
          if (id === 0) {
            seqValue.value[0].value = item.productSeq;
          } else {
            seqValue.value.push({
              value: item.productSeq,
            });
          }
        });
      } else if (i === "companyProductTypeId") {
        await storeDropdowns.actionDropdownCompanyProductTypesAsync(
          store.resultSingleDealerShipmentData.info.companyProductId
        );
        store.putDealerShipmentParam[i] =
          store.resultSingleDealerShipmentData.info[i];
      } else {
        store.putDealerShipmentParam[i] =
          store.resultSingleDealerShipmentData.info[i];
      }
    }
    if (i === "companyProductId") {
      companyProductId.value = store.resultSingleDealerShipmentData.info[i];
    }
  }

  document.querySelector("body").classList.remove("loading");
};

onMounted(async () => {
  await render();
});

// 送資料
const sendApi = async () => {
  document.querySelector("body").classList.add("loading");
  routerLightBoxSwitch.value = false;

  store.putDealerShipmentParam.companyProductSeqs = seqValue.value.map(
    (item) => {
      if (item.value !== "") {
        return item.value;
      }
    }
  );

  store.putDealerShipmentParam.companyProductSeqs =
    store.putDealerShipmentParam.companyProductSeqs.filter(
      (item) => item !== undefined
    );

  if (
    store.putDealerShipmentParam.companyProductSeqs.length < 1 ||
    store.putDealerShipmentParam.companyProductSeqs[0] === ""
  ) {
    document.querySelector("body").classList.remove("loading");
    store.resultErrorMessage = "請輸入至少一個產品序號";
    return (remindLightBoxSwitch.value = true);
  } else {
    store.resultErrorMessage = "";
  }

  await store.actionPutDealerShipmentAsync();

  if (store.resultErrorMessage !== "") {
    document.querySelector("body").classList.remove("loading");
    return (remindLightBoxSwitch.value = true);
  } else {
    routerStop.value = false;
    router.go(-1);
  }

  document.querySelector("body").classList.remove("loading");
};

const onSubmit = (values) => {
  const target = document.querySelector(".type_red");
  if (target) {
    const ww = window.innerWidth;
    let height;
    if (ww < 1024) {
      height = target.offsetTop - 88;
    } else {
      height = target.offsetTop - 16;
    }
    window.scroll({
      top: height,
      behavior: "smooth",
    });
  } else {
    sendApi();
  }
};

const schema = computed(() => {
  return Yup.object().shape({
    a: Yup.mixed().test("a", "此為必填欄位", (value) => value),
    b: Yup.mixed().test("b", "此為必填欄位", (value) => value),
    c: Yup.string().required("此為必填欄位"),
    d: Yup.string().required("此為必填欄位"),
    e: Yup.string().required("此為必填欄位"),
    f: Yup.string().required("此為必填欄位"),
    g: Yup.mixed().test("g", "此為必填欄位", (value) => value),
    h: Yup.string().required("此為必填欄位"),
    i: Yup.string().required("此為必填欄位"),
  });
});

const onInvalidSubmit = ({ values, errors, results }) => {
  const target = document.querySelector(".type_red");
  if (target) {
    const ww = window.innerWidth;
    let height;
    if (ww < 1024) {
      height = target.offsetTop - 88;
    } else {
      height = target.offsetTop - 16;
    }
    window.scroll({
      top: height,
      behavior: "smooth",
    });
  }
};

const SeqEvent = (isAdd, id) => {
  if (isAdd) {
    seqValue.value.push({
      value: "",
    });
  } else {
    seqValue.value.splice(id, 1);
  }
};

const backEvent = () => {
  routerLightBoxSwitch.value = false;
  routerStop.value = false;
  router.push(routerPath.value);
};

const getTypes = async (id) => {
  if (storeDropdowns.productMap.has(id)) return;
  await storeDropdowns.actionDropdownCompanyProductTypesAsync(id);
};
</script>

<template>
  <div class="content_box">
    <UserInformation />
    <p class="out_title">{{ title }}</p>
    <LightBox
      :lightBoxSwitch="successLightBoxSwitch"
      :small="true"
      class="clock_jump"
    >
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/check-mark.svg" />
        <p>編輯成功，重新登入後資料即可生效</p>
      </div>
      <div class="btn_box jcc">
        <router-link
          :to="{ name: 'CompanyList' }"
          class="btn deep l_size long_size"
          @click="successLightBoxSwitch = false"
        >
          返回列表
        </router-link>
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
    <LightBox :lightBoxSwitch="routerLightBoxSwitch" :small="true">
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/warning.svg" />
        <p>資料更改是否儲存？</p>
      </div>
      <div class="btn_box jcc">
        <a href="javascript:;" class="btn yellow l_size" @click="sendApi()">
          是
        </a>
        <a href="javascript:;" class="btn gray l_size" @click="backEvent()">
          否
        </a>
      </div>
    </LightBox>
    <Form
      id="companyForm"
      name="companyForm"
      @submit="onSubmit"
      @invalid-submit="onInvalidSubmit"
      :validation-schema="schema"
      v-slot="{ errors }"
    >
      <div class="content_main">
        <div class="label_form">
          <div class="select_box" :class="{ type_red: errors.a }">
            <label class="select_main">
              <Field
                required
                name="a"
                as="select"
                v-model="companyProductId"
                @change="getTypes(companyProductId)"
              >
                <option value="" selected disabled>請選擇</option>
                <template
                  v-for="(data, id) in storeDropdowns.resultCompanyProducts
                    ?.infos"
                  :key="id"
                >
                  <option :value="data.value">{{ data.text }}</option>
                </template>
              </Field>
              <b class="title">*產品項目</b>
              <UseSvg name="arrow_b"></UseSvg>
            </label>
            <span v-show="errors.a" class="remind_text">
              {{ errors.a }}
            </span>
          </div>

          <div
            class="select_box"
            :class="{ type_red: errors.b }"
            v-show="companyProductId !== null"
          >
            <label class="select_main">
              <Field
                required
                name="b"
                as="select"
                v-model="store.putDealerShipmentParam.companyProductTypeId"
              >
                <option value="" selected disabled>請選擇</option>
                <template
                  v-for="(
                    data, id
                  ) in storeDropdowns?.resultDropdownCompanyProductTypes"
                  :key="id"
                >
                  <option :value="data.value">{{ data.text }}</option>
                </template>
              </Field>
              <b class="title">*產品型號</b>
              <UseSvg name="arrow_b"></UseSvg>
            </label>
            <span v-show="errors.b" class="remind_text">
              {{ errors.b }}
            </span>
          </div>

          <div class="text_box has_icon date" :class="{ type_red: errors.c }">
            <label class="text_main">
              <Field
                type="date"
                v-slot="{ field }"
                name="c"
                v-model="store.putDealerShipmentParam.dealerShipmentDate"
              >
                <Datepicker
                  class="date_picker_fit"
                  :class="{
                    haveVal: store.putDealerShipmentParam.dealerShipmentDate,
                  }"
                  week-start="0"
                  locale="zh-TW"
                  hideOffsetDates
                  autoApply
                  showNowButton
                  nowButtonLabel="TODAY"
                  :clearable="true"
                  :enableTimePicker="false"
                  :format="format"
                  v-model="store.putDealerShipmentParam.dealerShipmentDate"
                  v-bind="field"
                >
                  <template #input-icon>
                    <UseSvg name="date"></UseSvg>
                  </template>
                </Datepicker>
              </Field>
              <b
                class="title"
                :class="{
                  focus: store.putDealerShipmentParam.dealerShipmentDate,
                }"
                >*出貨日期</b
              >
            </label>
            <span class="remind_text" v-show="errors.c">
              {{ errors.c }}
            </span>
          </div>
          <div class="text_box has_icon date" :class="{ type_red: errors.d }">
            <label class="text_main">
              <Field
                type="date"
                v-slot="{ field }"
                name="d"
                v-model="store.putDealerShipmentParam.warrantyStart"
              >
                <Datepicker
                  class="date_picker_fit"
                  :class="{
                    haveVal: store.putDealerShipmentParam.warrantyStart,
                  }"
                  week-start="0"
                  locale="zh-TW"
                  hideOffsetDates
                  autoApply
                  showNowButton
                  nowButtonLabel="TODAY"
                  :max-date="store.putDealerShipmentParam.warrantyEnd"
                  :clearable="true"
                  :enableTimePicker="false"
                  :format="format"
                  v-model="store.putDealerShipmentParam.warrantyStart"
                  v-bind="field"
                >
                  <template #input-icon>
                    <UseSvg name="date"></UseSvg>
                  </template>
                </Datepicker>
              </Field>
              <b
                class="title"
                :class="{
                  focus: store.putDealerShipmentParam.warrantyStart,
                }"
                >*保固起日</b
              >
            </label>
            <span class="remind_text" v-show="errors.d">
              {{ errors.d }}
            </span>
          </div>
          <div class="text_box has_icon date" :class="{ type_red: errors.e }">
            <label class="text_main">
              <Field
                type="date"
                v-slot="{ field }"
                name="e"
                v-model="store.putDealerShipmentParam.warrantyEnd"
              >
                <Datepicker
                  class="date_picker_fit"
                  :class="{
                    haveVal: store.putDealerShipmentParam.warrantyEnd,
                  }"
                  week-start="0"
                  locale="zh-TW"
                  hideOffsetDates
                  autoApply
                  showNowButton
                  nowButtonLabel="TODAY"
                  :min-date="store.putDealerShipmentParam.warrantyStart"
                  :clearable="true"
                  :enableTimePicker="false"
                  :format="format"
                  v-model="store.putDealerShipmentParam.warrantyEnd"
                  v-bind="field"
                >
                  <template #input-icon>
                    <UseSvg name="date"></UseSvg>
                  </template>
                </Datepicker>
              </Field>
              <b
                class="title"
                :class="{
                  focus: store.putDealerShipmentParam.warrantyEnd,
                }"
                >*保固迄日</b
              >
            </label>
            <span class="remind_text" v-show="errors.e">
              {{ errors.e }}
            </span>
          </div>
          <div class="text_box" :class="{ type_red: errors.f }">
            <label class="text_main">
              <Field
                name="f"
                type="text"
                required=""
                v-model="store.putDealerShipmentParam.customer"
              />
              <b class="title">*醫院</b>
            </label>
            <span v-show="errors.f" class="remind_text">
              {{ errors.f }}
            </span>
          </div>
          <div class="select_box" :class="{ type_red: errors.g }">
            <label class="select_main">
              <Field
                required
                name="g"
                as="select"
                v-model="store.putDealerShipmentParam.dealerId"
              >
                <option value="" selected disabled>請選擇</option>
                <template
                  v-for="(data, id) in storeDealer.resultDealerData.infos"
                >
                  <option :value="data.dealerId">{{ data.dealerName }}</option>
                </template>
              </Field>
              <b class="title">*經銷商名</b>

              <UseSvg name="arrow_b"></UseSvg>
            </label>
            <span v-show="errors.g" class="remind_text">
              {{ errors.g }}
            </span>
          </div>
          <div class="text_box" :class="{ type_red: errors.h }">
            <label class="text_main">
              <Field
                name="h"
                type="text"
                required=""
                v-model="store.putDealerShipmentParam.salesman"
              />
              <b class="title">*業務代表</b>
            </label>
            <span v-show="errors.h" class="remind_text">
              {{ errors.h }}
            </span>
          </div>
          <div class="text_box" :class="{ type_red: errors.i }">
            <label class="text_main">
              <Field
                name="i"
                type="text"
                required=""
                v-model="store.putDealerShipmentParam.salesmanPhone"
              />
              <b class="title">*業務電話</b>
            </label>
            <span v-show="errors.i" class="remind_text">
              {{ errors.i }}
            </span>
          </div>
        </div>
      </div>
    </Form>
    <p class="out_title">產品序號</p>
    <div class="content_main">
      <div class="label_form">
        <template v-for="(data, id) in seqValue" :key="id">
          <div class="text_box fullup right_icon">
            <label class="text_main">
              <input type="text" required v-model="data.value" />
              <b class="title">序號{{ id + 1 }}</b>
            </label>
            <a
              href="javascript:;"
              @click="SeqEvent(false, id)"
              class="icon"
              v-if="id !== 0"
            >
              <UseSvg name="remove"></UseSvg>
            </a>
          </div>
        </template>
        <a
          href="javascript:;"
          class="c_main linkuse w_100"
          @click="SeqEvent(true)"
          >+ 新增序號</a
        >
      </div>
    </div>
    <div class="btn_box jcc three">
      <button
        type="submit"
        class="btn yellow img_w16 l_size"
        form="companyForm"
      >
        <img src="@/assets/img/icon/save.svg" />
        存檔
      </button>
      <button class="btn gray l_size" @click="render">
        <img src="@/assets/img/icon/restore.svg" />
        重設
      </button>
      <a href="javascript:;" class="btn gray l_size" @click="$router.go(-1)">
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </a>
    </div>
  </div>
</template>
