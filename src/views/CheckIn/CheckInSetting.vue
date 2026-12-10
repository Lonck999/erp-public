<script setup>
import UserInformation from "@/components/UserInformation.vue";
import LightBox from "@/components/LightBox.vue";
import { useStoreCheckIn } from "@/store/checkIn";
import { storeToRefs } from "pinia";
import { onMounted, onUnmounted, ref } from "vue";
import { computed } from "@vue/reactivity";
import { useRoute, useRouter } from "vue-router";
import CheckInForm from "@/components/CheckIn/CheckInForm.vue";
// out title
defineProps({
  title: String,
});

// route
const route = useRoute();
const router = useRouter();
const actionNow = computed(() => {
  switch (route.name) {
    case "CheckInEdit":
      return "Edit";
    case "CheckInAdd":
      return "Add";
    case "CheckInView":
      return "View";
    default:
      break;
  }
});

// store clocktime
const store = useStoreCheckIn();
const {
  data_historyTime,
  options_init: data_options,
  res_checkIn,
} = storeToRefs(store);
const { getClocktimeHistoryAsync } = store;
const showLightBox = ref(false);
const remindLightBoxSwitch = ref(false);
const errorMsg = ref("");
const showLightBoxEvent = (result, errorMessage) => {
  if (errorMessage !== "") {
    remindLightBoxSwitch.value = result;
    errorMsg.value = errorMessage;
  } else {
    showLightBox.value = result;
  }
};
const resetEventValue = ref(0);

onMounted(async () => {});

const reset = async () => {
  resetEventValue.value++;
};

function transHistoryData(source, target) {
  Object.keys(target).map((key) => {
    if (!source[key]) return;
    if (key === "workOvertimeMonthlyLimit") {
      target.monthTotalHour1 = source[key];
      target.monthTotalHour2 = source[key];
      target.monthTotalHour3 = source[key];
      return;
    }
    if (key === "clockType") {
      target.clockTypeList = source[key].split(",");
      return;
    }
    if (key === "earlyClock") {
      if (!!source[key]) target.earlyAlert = true;
    }
    if (key === "lateClock") {
      if (!!source[key]) target.lateAlert = true;
    }
    if (key === "flexible") {
      if (!!source[key]) target.flexible = true;
    }

    target[key] = source[key];
  });
}
</script>

<template>
  <LightBox :lightBoxSwitch="showLightBox" :small="true" class="">
    <div class="light_remind_text normal">
      <p>
        <img v-if="res_checkIn.status" src="@/assets/img/icon/check-mark.svg" />
        <img v-else src="@/assets/img/icon/warning.svg" />
      </p>

      <p>
        <template v-if="res_checkIn.status && actionNow === 'Add'">
          打卡時段申請成功 <br />
          遲到扣薪設定需重新登入後生效
        </template>
        <template v-else-if="res_checkIn.status && actionNow === 'Edit'">
          打卡時段編輯成功 <br />
          遲到扣薪設定需重新登入後生效
        </template>
        <template v-else>{{ res_checkIn.errorMessage }}</template>
      </p>
    </div>

    <div class="btn_box jcc">
      <router-link
        v-if="res_checkIn.status"
        :to="{ name: 'CheckInList' }"
        class="btn deep l_size long_size"
      >
        返回打卡管理列表
      </router-link>

      <a
        v-else
        href="javascript:;"
        class="btn deep l_size long_size"
        @click="showLightBox = false"
      >
        關閉
      </a>
    </div>
  </LightBox>
  <LightBox :lightBoxSwitch="remindLightBoxSwitch" :small="true">
    <div class="light_remind_text normal">
      <img src="@/assets/img/icon/warning.svg" />
      <p>
        {{ errorMsg }}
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

  <div class="content_box">
    <UserInformation />

    <p class="out_title">{{ title }}</p>

    <CheckInForm
      formName="checkIn_form"
      :actionNow="actionNow"
      @showLightBox="showLightBoxEvent"
      :reset="resetEventValue"
    />

    <div class="btn_box jcc">
      <button
        type="submit"
        form="checkIn_form"
        class="btn yellow img_w16 l_size"
        v-if="actionNow !== 'View'"
      >
        <img src="@/assets/img/icon/save.svg" />
        存檔
      </button>
      <button
        class="btn gray l_size"
        @click.prevent="reset()"
        v-if="actionNow === 'Edit'"
      >
        <img src="@/assets/img/icon/restore.svg" />
        重設
      </button>
      <router-link :to="{ name: 'CheckInList' }" class="btn gray l_size">
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </router-link>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/scss/parameter" as *;

.text_box {
  &.type_red {
    .flexible::before {
      color: $C_RED;
    }
  }

  .text_main {
    &.flexible {
      position: relative;

      &::before {
        content: "min";
        position: absolute;
        top: 50%;
        right: 1rem;
        transform: translateY(-50%);
      }

      input {
        padding-right: 3rem;
      }
    }

    b:nth-of-type(2) {
      left: 4.65rem;

      &.focus {
        left: 4.65rem;
      }
    }
  }
}

.search_box {
  align-items: flex-start !important;

  @include rwd1023 {
    align-items: unset;
  }
}

.type_red {
  :deep(input) {
    border-color: $C_RED !important;
  }
}
</style>
