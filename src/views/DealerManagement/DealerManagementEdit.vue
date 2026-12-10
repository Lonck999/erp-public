<script setup>
import { useRoute, useRouter } from "vue-router";

import UserInformation from "@/components/UserInformation.vue";
import UseSvg from "@/components/ShowSvg.vue";
import { useStoreDealer } from "@/store/dealer";
import { useStoreDropdowns } from "@/store/dropdowns";

import { ref, onMounted, onUnmounted } from "vue";
import { computed } from "@vue/reactivity";

import { Form, Field } from "vee-validate";
import * as Yup from "yup";
import LightBox from "@/components/LightBox.vue";

const props = defineProps({
  title: {
    type: String,
  },
});

const route = useRoute();
const router = useRouter();
const store = useStoreDealer();
const dropdowns = useStoreDropdowns();
const remindLightBoxSwitch = ref(false);
const successLightBoxSwitch = ref(false);
const townList = ref(new Map());
const multiples = ref([]);
let multipleValue = ref([]);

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
    whitelist.indexOf(router.options.history.state.current.split("/")[1]) === -1
  ) {
    sessionStorage.removeItem("storeData");
    // 跳轉到非白名單的頁面，移除儲存的搜尋條件
  }
});

const render = async () => {
  document.querySelector("body").classList.add("loading");
  store.$reset();
  dropdowns.$reset();

  store.getSingleDealerParam.dealerId = parseInt(route.params.dealerId);
  store.putDealerParam.dealerId = parseInt(route.params.dealerId);
  multiples.value = [];
  multipleValue.value = [];

  await Promise.all([
    store.actionGetSingleDealerAsync(),
    dropdowns.actionGetDropdownCityAsync(),
    dropdowns.actionGetDropdownTownCityAsync(0),
  ]);

  for (let i in store.putDealerParam) {
    if (i in store.resultSingleDealerData.info) {
      if (i === "dealerCityId") {
        cityChang(store.resultSingleDealerData.info.dealerCityId);
      }
      store.putDealerParam[i] = store.resultSingleDealerData.info[i];
    }
  }

  if (store.resultSingleDealerData.info.dealerCities.length > 0) {
    store.resultSingleDealerData.info.dealerCities.forEach((item) => {
      multipleValue.value.push(item.cityId);
      document
        .querySelectorAll(`.flow_role option[value='${item.cityId}']`)[0]
        .classList.add("d_real_none");
      multiples.value.push({
        text: item.cityName,
        value: item.cityId,
      });
    });
  }

  // 負責區域需要重新渲染

  document.querySelector("body").classList.remove("loading");
};

onMounted(async () => {
  await render();
});

const cityChang = async (cityId) => {
  document.querySelector("body").classList.add("loading");
  if (!townList.value.has(cityId)) {
    await dropdowns.actionGetDropdownTownCityAsync(cityId);
    townList.value.set(cityId, dropdowns.resultDropdownTown.infos);
  } else {
    dropdowns.resultDropdownTown.infos = townList.value.get(cityId);
  }

  // if (index !== undefined) {
  //   store.putDealerParam.dealerTownId = "";
  // } else {
  //   store.putDealerParam.dealerCityId = "";
  // }
  document.querySelector("body").classList.remove("loading");
};

// 送資料
const sendApi = async () => {
  document.querySelector("body").classList.add("loading");
  store.putDealerParam.cities = multiples.value.map((item) =>
    parseInt(item.value)
  );

  await store.actionPutDealerAsync();

  if (store.resultErrorMessage !== "") {
    document.querySelector("body").classList.remove("loading");
    return (remindLightBoxSwitch.value = true);
  } else {
    router.push({
      name: "DealerManagementList",
    });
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
    guiNumber: Yup.mixed().test("", "請輸入有效統一編號碼", (value) => {
      if (!value.match(/^\d{8}$/)) return false;
      // ↑ 檢測是否為8位的數字
      const rule = [1, 2, 1, 2, 1, 2, 4, 1];
      // ↑ 驗證規則需要的乘數
      let result = 0;
      rule.forEach((item, index) => {
        let count = parseInt(value[index]) * item;
        // ↑ 第n個數字乘上rule[n]
        if (count >= 10) count = ((count / 10) | 0) + (count % 10);
        // ↑ 如果乘起來 >= 10的話 就兩數相加
        result = result + count;
        // ↑ 把計算好的數字總和
      });
      if (result % 5 === 0) return true;
      // ↑ 2023/04 開始會有新規則的統編 只要總和可以被5整除就是合法的 (舊制是可以被10整除)
      else {
        if (parseInt(value[6]) !== 7) return false;
        else {
          result--;
          return result % 5 === 0 ? true : false;
          // ↑ 特殊規則 如果第7個數字是7的話 他的乘積(7 * 4 = 28) => (2 + 8 = 10) 可以當1或是當0使用
          // 上面寫好的算式是預設當1來使用 所以如果沒過的話可以再減1判斷一次
        }
      }
    }),
    dealerName: Yup.string().required("此為必填欄位"),
    dealerHead: Yup.string().required("此為必填欄位"),
    dealerTitle: Yup.string().required("此為必填欄位"),
    dealerPhone: Yup.string().required("此為必填欄位"),
    dealerAddress: Yup.string().required("此為必填欄位"),
    dealerCityId: Yup.mixed().required("此為必填欄位"),
    dealerTownId: Yup.mixed().required("此為必填欄位"),
    cities: Yup.mixed().test(
      "cities",
      "此為必填欄位",
      () => multiples.value?.length > 0
    ),
    dealerEmail: Yup.string()
      .required("此為必填欄位")
      .email("電子信箱需要符合格式"),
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

const clearSelect = (e) => (e.target.value = null);

const multipleEvent = (e) => {
  if (e.target.value === "") {
    return;
  }
  multipleValue.value.push(parseInt(e.target.value));
  multiples.value.push({
    text: document
      .querySelectorAll(`.flow_role option[value='${e.target.value}']`)[0]
      .getAttribute("data-text"),
    value: document
      .querySelectorAll(`.flow_role option[value='${e.target.value}']`)[0]
      .getAttribute("data-value"),
  });
  document
    .querySelectorAll(`.flow_role option[value='${e.target.value}']`)[0]
    .classList.add("d_real_none");
};

const removeMultiples = (e) => {
  const removeValue = multipleValue.value.splice(e, 1);
  multiples.value.splice(e, 1);
  document
    .querySelectorAll(`.flow_role option[value='${removeValue[0]}']`)[0]
    .classList.remove("d_real_none");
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
          <div class="text_box" :class="{ type_red: errors.guiNumber }">
            <label class="text_main">
              <Field
                name="guiNumber"
                type="text"
                required=""
                v-model="store.putDealerParam.guiNumber"
              />
              <b class="title">*統一編號</b>
            </label>
            <span v-show="errors.guiNumber" class="remind_text">
              {{ errors.guiNumber }}
            </span>
          </div>
          <div class="text_box" :class="{ type_red: errors.dealerName }">
            <label class="text_main">
              <Field
                name="dealerName"
                type="text"
                required=""
                v-model="store.putDealerParam.dealerName"
              />
              <b class="title">*經銷商公司名稱</b>
            </label>
            <span v-show="errors.dealerName" class="remind_text">
              {{ errors.dealerName }}
            </span>
          </div>
          <div class="text_box" :class="{ type_red: errors.dealerHead }">
            <label class="text_main">
              <Field
                name="dealerHead"
                type="text"
                required=""
                v-model="store.putDealerParam.dealerHead"
              />
              <b class="title">*代表人</b>
            </label>
            <span v-show="errors.dealerHead" class="remind_text">
              {{ errors.dealerHead }}
            </span>
          </div>
          <div class="text_box" :class="{ type_red: errors.dealerTitle }">
            <label class="text_main">
              <Field
                name="dealerTitle"
                type="text"
                required=""
                v-model="store.putDealerParam.dealerTitle"
              />
              <b class="title">*職稱</b>
            </label>
            <span v-show="errors.dealerTitle" class="remind_text">
              {{ errors.dealerTitle }}
            </span>
          </div>
          <div class="text_box" :class="{ type_red: errors.dealerPhone }">
            <label class="text_main">
              <Field
                name="dealerPhone"
                type="number"
                required=""
                v-model="store.putDealerParam.dealerPhone"
              />
              <b class="title">*電話</b>
            </label>
            <span v-show="errors.dealerPhone" class="remind_text">
              {{ errors.dealerPhone }}
            </span>
          </div>
          <div class="text_box" :class="{ type_red: errors.dealerEmail }">
            <label class="text_main">
              <Field
                name="dealerEmail"
                type="email"
                required=""
                v-model="store.putDealerParam.dealerEmail"
              />
              <b class="title">*E-mail</b>
            </label>
            <span v-show="errors.dealerEmail" class="remind_text">
              {{ errors.dealerEmail }}
            </span>
          </div>
          <div class="address_box">
            <div
              class="select_box sort_show"
              :class="{ type_red: errors.dealerCityId }"
            >
              <label class="select_main">
                <Field
                  as="select"
                  name="dealerCityId"
                  required
                  v-model="store.putDealerParam.dealerCityId"
                  @change="cityChang(store.putDealerParam.dealerCityId)"
                >
                  <template
                    v-for="(city, Index) in dropdowns.resultDropdownCity.infos"
                  >
                    <option :value="city.value">{{ city.text }}</option>
                  </template>
                </Field>
                <b class="title">*縣市</b>
                <UseSvg name="arrow_b"></UseSvg>
              </label>
              <span v-show="errors.dealerCityId" class="remind_text">{{
                errors.dealerCityId
              }}</span>
            </div>
            <div
              class="select_box sort_show"
              :class="{ type_red: errors.dealerTownId }"
            >
              <label class="select_main">
                <Field
                  as="select"
                  name="dealerTownId"
                  required
                  v-model="store.putDealerParam.dealerTownId"
                >
                  <template
                    v-for="(town, Index) in townList?.get(
                      store.putDealerParam.dealerCityId
                    )"
                  >
                    <option :value="town.value">{{ town.text }}</option>
                  </template>
                </Field>
                <b class="title">*鄉鎮</b>
                <UseSvg name="arrow_b"></UseSvg>
              </label>
              <span v-show="errors.dealerTownId" class="remind_text">{{
                errors.dealerTownId
              }}</span>
            </div>
            <div class="text_box" :class="{ type_red: errors.dealerAddress }">
              <label class="text_main">
                <Field
                  name="dealerAddress"
                  type="text"
                  required=""
                  v-model="store.putDealerParam.dealerAddress"
                />
                <b class="title">*地址</b>
              </label>
              <span v-show="errors.dealerAddress" class="remind_text">
                {{ errors.dealerAddress }}
              </span>
            </div>
          </div>
          <div
            class="select_box multiple_box flow_role fullup"
            :class="{
              focus: multipleValue.length > 0,
              multiple_focus: multipleValue.length <= 0,
              type_red: errors.cities,
            }"
          >
            <label class="select_main">
              <Field
                as="select"
                name="cities"
                required
                class="multiple_select"
                @click="clearSelect($event)"
                @change="multipleEvent($event)"
              >
                <option value="" selected disabled>請選擇</option>
                <template
                  v-for="(item, id) in dropdowns.resultDropdownCity.infos"
                  :key="id"
                >
                  <option
                    :value="item.value"
                    :data-text="item.text"
                    :data-value="item.value"
                  >
                    {{ item.text }}
                  </option>
                </template>
              </Field>

              <b class="title">*負責區域 - 可複選</b>
              <UseSvg name="arrow_b"></UseSvg>
              <div class="multiple">
                <p v-for="(multiple, id) in multiples" :key="id">
                  {{ multiple.text }}
                  <a
                    href="javascript:;"
                    class="close"
                    @click="removeMultiples(id)"
                  >
                    <UseSvg name="close"></UseSvg>
                  </a>
                </p>
              </div>
            </label>
          </div>
          <div class="text_box">
            <label class="text_main">
              <input
                required
                name="dealerPhone"
                type="text"
                v-model="store.putDealerParam.dealerAccount"
                disabled
              />
              <b class="title">經銷商帳號</b>
            </label>
          </div>
          <div class="text_box">
            <label class="text_main">
              <input
                required
                name="dealerPhone"
                type="text"
                v-model="store.putDealerParam.newPin"
              />
              <b class="title">新設驗証碼 </b>
            </label>
          </div>
        </div>
      </div>
    </Form>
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
      <router-link
        :to="{
          name: 'DealerManagementList',
        }"
        class="btn gray l_size"
      >
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </router-link>
    </div>
  </div>
</template>
