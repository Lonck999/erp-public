<script setup>
import { onMounted, onUnmounted, ref, watch } from "vue";
import { onBeforeRouteLeave, useRouter } from "vue-router";
import { storeToRefs } from "pinia";

import UserInformation from "@/components/UserInformation.vue";
import ShowSvg from "@/components/ShowSvg.vue";
import LightBox from "@/components/LightBox.vue";

// 3rd party plugin

import { Form, Field } from "vee-validate";
import * as Yup from "yup";

import { useCarStore } from "@/store/car";

defineProps({
  title: String,
});

const router = useRouter();

const store_car = useCarStore();
const { param_post } = storeToRefs(store_car);
const { postCarType, intParamPost } = store_car;

onMounted(async () => {});
onUnmounted(() => {
  intParamPost();
});

onBeforeRouteLeave((to) => {
  if (to.name !== "CarList") sessionStorage.removeItem("param_get");
});

const schema = Yup.object().shape({
  carNumber: Yup.string().required("此為必填欄位"),
  carType: Yup.string().required("此為必填欄位"),
  initDrive: Yup.string().nullable().required("此為必填欄位"),
});

// const statusText = ref(true);
// const showLightBox = ref(false);
const formSubmit = async () => {
  document.querySelector("body").classList.add("loading");

  const { data } = await postCarType();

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
                  v-model="param_post.carNumber"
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
                  v-model="param_post.carType"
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
                  type="text"
                  v-model="param_post.initDrive"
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
