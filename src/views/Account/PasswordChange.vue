<script setup>
import UserInformation from "@/components/UserInformation.vue";
import ShowSvg from "@/components/ShowSvg.vue";
import PicCode from "@/components/PicCode.vue";

import { useStoreAccount } from "@/store/account";

import { Form, Field } from "vee-validate";
import * as Yup from "yup";
import { ref, onMounted, onUnmounted } from "vue";
import LightBox from "@/components/LightBox.vue";
import { storeToRefs } from "pinia";

defineProps({ title: String });

const store = useStoreAccount();
const { res_putUpdatePd, data_putUpdatePd: data_post } = storeToRefs(store);
const { putUpdatePd } = store;

// const data_post = ref({
//   originPassword: "",
//   newPassword: "",
//   newPassword_confirm: "",
//   verifyCode: "",
// });

// 驗證碼 DOM
const checkCodeRef = ref();

// input 明/暗碼切換
const originPassShow = ref(false);
const newPassShow = ref(false);
const confirmPassShow = ref(false);

const schema = Yup.object().shape({
  originPassword: Yup.string().required("此為必填欄位"),
  newPassword: Yup.string()
    .min(8, "密碼不可小於8位數")
    .required("此為必填欄位"),
  newPassword_confirm: Yup.string()
    .required("此為必填欄位")
    .test(
      "password_confirm",
      "與新密碼不相符",
      (value) => value === data_post.value.newPassword
    ),
  verifyCode: Yup.string()
    .test(
      "imgCode_confirm",
      "驗證碼錯誤",
      (value) => value === checkCodeRef.value.imgCode
    )
    .required("此為必填欄位"),
});

// form submit
const formSubmit = async (value) => {
  
  btnBlock.value = true;
  document.querySelector("body").classList.add("loading")
  await putUpdatePd({
    op: data_post.value.originPassword,
    np: data_post.value.newPassword,
  });
  document.querySelector("body").classList.remove("loading")
  showLightBox.value = true;
  btnBlock.value = false;
};

const onInvalidSubmit = ({ values, errors, results }) => {
  
};

const loginParam = ref(localStorage.loginParams)

onMounted(() => {

});

onUnmounted(() => {
  store.$reset();
});

// lightBox
const showLightBox = ref(false);
const btnBlock = ref(false);
const success = () => {
  showLightBox.value = false;
  store.$reset();
};
</script>

<template>
  <LightBox :lightBoxSwitch="showLightBox" :small="true" class="">
    <div class="light_remind_text normal">
      <p>
        <img v-if="res_putUpdatePd.status" src="@/assets/img/icon/check-mark.svg" />
        <img v-else src="@/assets/img/icon/warning.svg" />
      </p>

      <p>
        <template v-if="res_putUpdatePd.status">密碼修改成功</template>
        <template v-else>{{ res_putUpdatePd.errorMessage }}</template>
      </p>
    </div>

    <div class="btn_box jcc">
      <router-link v-if="res_putUpdatePd.status" :to="{name: 'Login',params:{companyName:loginParam}}" class="btn deep l_size long_size">
        再次登入
      </router-link>

      <a v-else href="javascript:;" class="btn deep l_size long_size" @click="showLightBox = false">
        關閉
      </a>
    </div>
  </LightBox>

  <div class="content_box">
    <UserInformation />

    <p class="out_title">{{ title }}</p>

    <Form class="content_main" id="passwordChange_form" name="passwordChange_form" @submit="formSubmit"
      @invalid-submit="onInvalidSubmit" :validation-schema="schema" v-slot="{ errors }">
      <div class="label_form one_col_center">
        <!-- 原密碼 -->
        <label class="text_box pin before_none" :class="{ type_red: errors.originPassword }">
          <span class="showSvg">
            <ShowSvg name="pin" />
          </span>

          <Field v-bind="{ type: originPassShow ? 'text' : 'password' }" name="originPassword" required
            v-model="data_post.originPassword" autocomplete="off" />

          <b class="title">原密碼</b>
          <span class="eye" :class="{ open: originPassShow }" @click="originPassShow = !originPassShow"></span>
          <span v-show="errors.originPassword" class="remind_text">{{ errors.originPassword }}
          </span>
        </label>

        <!-- 新密碼 -->
        <label class="text_box pin before_none" :class="{ type_red: errors.newPassword }">
          <span class="showSvg">
            <ShowSvg name="pin" />
          </span>
          <Field v-bind="{ type: newPassShow ? 'text' : 'password' }" name="newPassword" required
            v-model="data_post.newPassword" autocomplete="off" />
          <b class="title">新密碼</b>
          <span class="eye" :class="{ open: newPassShow }" @click="newPassShow = !newPassShow"></span>
          <span v-show="errors.newPassword" class="remind_text">{{ errors.newPassword }}
          </span>
        </label>

        <!-- 再次確認 -->
        <label class="text_box pin before_none" :class="{ type_red: errors.newPassword_confirm }">
          <span class="showSvg">
            <ShowSvg name="pin" />
          </span>
          <Field v-bind="{ type: confirmPassShow ? 'text' : 'password' }" name="newPassword_confirm" required
            v-model="data_post.newPassword_confirm" autocomplete="off" />
          <b class="title">再次輸入新密碼</b>
          <span class="eye" :class="{ open: confirmPassShow }" @click="confirmPassShow = !confirmPassShow"></span>
          <span v-show="errors.newPassword_confirm" class="remind_text">{{ errors.newPassword_confirm }}
          </span>
        </label>

        <div class="verify_box">
          <label class="text_box num before_none" :class="{ type_red: errors.verifyCode }">
            <span class="showSvg">
              <ShowSvg name="def" />
            </span>
            <Field type="text" name="verifyCode" required v-model="data_post.verifyCode" autocomplete="off" />
            <b class="title">驗證碼</b>
            <span v-show="errors.verifyCode" class="remind_text">{{ errors.verifyCode }}
            </span>
          </label>

          <span>
            <PicCode ref="checkCodeRef" />
          </span>
          <b class="reset" @click="checkCodeRef.handleDraw()">
            <img src="@/assets/img/icon/reset.svg" />
          </b>
        </div>
      </div>
    </Form>

    <div class="btn_box jcc">
      <button form="passwordChange_form" type="submit" class="btn yellow img_w16 l_size"
        :class="{ disabled: btnBlock }">
        <ShowSvg name="send"></ShowSvg>
        確認修改
      </button>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/scss/parameter" as *;

.one_col_center {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 2rem;

  >* {
    width: 100%;
    max-width: 50%;

    @include rwd767 {
      max-width: unset;
    }
  }

  input {
    height: 52px !important;
  }

  .showSvg {
    position: absolute;
    top: 50%;
    left: 1.5rem;
    transform: translateY(-50%);
    display: flex;
    color: $C_FOCUS;
  }

  .type_red {
    .showSvg {
      color: $C_RED;
    }
  }
}

.verify_box {
  display: flex;
  align-items: center;
  gap: 1rem;

  @include rwd767 {
    flex-wrap: wrap;
    justify-content: flex-end;
  }

  &:has(.type_red) {
    margin-bottom: 1.375rem;
  }

  .text_box {
    flex-grow: 1;

    &.type_red {
      margin-bottom: unset;
    }
  }
}

.img-verify {
  display: flex;
  height: 52px;
}

b.reset {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 52px;
  aspect-ratio: 1;
  border-radius: 0.5rem;
  background-color: $C_GRAY;
  cursor: pointer;
  transition: transform 0.15s;

  &:hover {
    transform: scale(1.05);
  }

  &:active {
    transform: scale(0.95);
  }

  img {
    width: 1rem;
  }
}
</style>
