<script setup>
import { onMounted, onUnmounted, ref, watch } from "vue";
import { onBeforeRouteLeave, useRoute, useRouter } from "vue-router";
import { storeToRefs } from "pinia";

import { numberOnlyNonZeroFirst, numberOnlyNoDot } from "@/assets/js/common.js";

import UserInformation from "@/components/UserInformation.vue";
import ShowSvg from "@/components/ShowSvg.vue";
import LightBox from "@/components/LightBox.vue";

// 3rd party plugin

import { Form, Field } from "vee-validate";
import * as Yup from "yup";

import { useCarStore } from "@/store/car";
import { useStoreDropdowns } from "@/store/dropdowns";

defineProps({
  title: String
});

const router = useRouter();
const route = useRoute();

const store_car = useCarStore();
const { data_get, param_put } = storeToRefs(store_car);
const { getCarTypeById, putCarType } = store_car;

const store_dropdown = useStoreDropdowns();
const { dropdown_gasTank } = storeToRefs(store_dropdown);
const { getDropdownGasTank } = store_dropdown;

const currentId = Number(route.params.id);
onMounted(async () => {
  document.querySelector("body").classList.add("loading");

  await Promise.all([getCarTypeById(currentId), getDropdownGasTank()]);
  dataTrans();

  document.querySelector("body").classList.remove("loading");
});

function dataTrans() {
  Object.assign(param_put.value, {
    carId: data_get.value.info.carId,
    carNumber: data_get.value.info.carNumber,
    carType: data_get.value.info.carType,
    initDrive: data_get.value.info.initDrive
  });
}

onUnmounted(async () => {
  data_get.value = {};
});

onBeforeRouteLeave((to) => {
  if (to.name !== "CarList") sessionStorage.removeItem("param_get");
});

const schema = Yup.object().shape({
  carNumber: Yup.string().required("此為必填欄位"),
  carType: Yup.string().required("此為必填欄位"),
  initDrive: Yup.string().typeError("必須為數字").required("此為必填欄位").test(
    "initDrive",
    "需小於目前公里數",
    (value) => value <= data_get.value?.info?.currentDrive
  ),
});

const formSubmit = async () => {
  document.querySelector("body").classList.add("loading");

  const { data } = await putCarType();
  if (data.status) {
  } else {
    message_error.value = data.errorMessage;
    showLightBox.value = true;
    document.querySelector("body").classList.remove("loading");
    return;
  }

  router.push({ name: "CarList" });
  document.querySelector("body").classList.remove("loading");
};

// onInvalid submit -------
const onInvalidSubmit = (moveHeight = 98) => {
  const target = document.querySelector(".type_red");
  if (target) {
    const height = target.offsetTop - moveHeight;
    window.scroll({
      top: height,
      behavior: "smooth",
    });
  }
};

// lightbox -------
const showLightBox = ref(false);
const message_error = ref("");
</script>

<template>
  <div class="content_box">
    <LightBox :lightBoxSwitch="showLightBox" :small="true">
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/warning.svg" />
        <p>
          {{ message_error }}
        </p>
      </div>
      <div class="btn_box jcc">
        <a
          href="javascript:;"
          class="btn deep l_size long_size"
          @click="(showLightBox = false), (message_error = '')"
        >
          關閉
        </a>
      </div>
    </LightBox>

    <UserInformation />

    <p class="out_title">{{ title }}</p>

    <Form
      class="content_main"
      id="form_carAdd"
      name="form_carAdd"
      @submit="formSubmit"
      @invalid-submit="onInvalidSubmit"
      :validation-schema="schema"
      v-slot="{ errors }"
    >
      <div class="label_form">
        <div class="row_type">
          <div class="row_title d_rwd_none">*車牌</div>
          <div class="row_content c2">
            <div class="text_box" :class="{ type_red: errors.carNumber }">
              <label class="text_main">
                <Field
                  name="carNumber"
                  required
                  type="text"
                  v-model="param_put.carNumber"
                >
                </Field>
                <b class="title">車牌</b>
              </label>

              <span v-show="errors.carNumber" class="remind_text">{{
                errors.carNumber
              }}</span>
            </div>
          </div>
        </div>

        <div class="row_type">
          <div class="row_title d_rwd_none">*車種</div>
          <div class="row_content c2">
            <div class="text_box" :class="{ type_red: errors.carType }">
              <label class="text_main">
                <Field
                  name="carType"
                  required
                  type="text"
                  v-model="param_put.carType"
                >
                </Field>
                <b class="title">車種</b>
              </label>

              <span v-show="errors.carType" class="remind_text">{{
                errors.carType
              }}</span>
            </div>
          </div>
        </div>

        <div class="row_type">
          <div class="row_title d_rwd_none">*初始公里數</div>
          <div class="row_content c2">
            <div class="text_box" :class="{ type_red: errors.initDrive }">
              <label class="text_main">
                <Field
                  name="initDrive"
                  required
                  type="number"
                  v-model.number="param_put.initDrive"
                  @keypress="numberOnlyNonZeroFirst($event)"
                >
                </Field>
                <b class="title">初始公里數</b>
              </label>

              <span v-show="errors.initDrive" class="remind_text">{{
                errors.initDrive
              }}</span>
            </div>
          </div>
        </div>

        <div class="row_type stop_event">
          <div class="row_title d_rwd_none">目前公里數</div>
          <div class="row_content c2">
            <div class="text_box">
              <label class="text_main">
                <input
                  required
                  type="number"
                  :value="data_get?.info?.currentDrive"
                >
                <b class="title">目前公里數</b>
              </label>
            </div>
          </div>
        </div>

        <div class="row_type stop_event">
          <p class="row_title">是否經過高速公路</p>
          <div class="row_content">
            <div class="radio_box">
              <div class="radio_main">
                <label>
                  <input
                    type="radio"
                    :value="true"
                    required
                    :checked="data_get?.info?.isHighway === true"
                  />
                  <b></b>
                  是
                </label>
                <label>
                  <input
                    type="radio"
                    :value="false"
                    required
                    :checked="data_get?.info?.isHighway === false"
                  />
                  <b></b>
                  否
                </label>
              </div>
            </div>
          </div>
        </div>

        <div class="row_type stop_event">
          <p class="row_title">是否路邊停車</p>
          <div class="row_content">
            <div class="radio_box">
              <div class="radio_main">
                <label>
                  <input
                    type="radio"
                    :value="true"
                    required
                    :checked="data_get?.info?.isStreetParking === true"
                  />

                  <b />
                  是
                </label>

                <label>
                  <input
                    type="radio"
                    :value="false"
                    required
                    :checked="data_get?.info?.isStreetParking === false"
                  />
                  <b />
                  否
                </label>
              </div>
            </div>
          </div>
        </div>

        <div class="row_type stop_event">
          <p class="row_title">車子是否刮傷</p>
          <div class="row_content">
            <div class="radio_box">
              <div class="radio_main">
                <label>
                  <input
                    type="radio"
                    :value="true"
                    required
                    :checked="data_get?.info?.isScratch === true"
                  />
                  <b />
                  是
                </label>

                <label>
                  <input
                    type="radio"
                    :value="false"
                    required
                    :checked="data_get?.info?.isScratch === false"
                  />
                  <b />
                  否
                </label>
              </div>
            </div>
          </div>
        </div>

        <div class="row_type stop_event">
          <div class="row_title">油箱油量</div>
          <div class="row_content">
            <div class="radio_box">
              <div class="radio_main">
                <label v-for="item in dropdown_gasTank" :key="item.value">
                  <input
                    type="radio"
                    required
                    :value="item.value"
                    :checked="data_get?.info?.gasTankStatus === item.value"
                  />

                  <b />
                  {{ item.text }}
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Form>
    <!-- btn_box -->
    <div class="btn_box jcc">
      <button
        type="submit"
        class="btn yellow img_w16 l_size"
        form="form_carAdd"
      >
        <ShowSvg name="send" />送出申請
      </button>
      <router-link
        :to="{ name: 'CarList' }"
        class="btn gray img_w16 l_size use_svg"
        ><ShowSvg name="back" />返回列表</router-link
      >
    </div>
  </div>
</template>

<style lang="scss" scoped></style>
