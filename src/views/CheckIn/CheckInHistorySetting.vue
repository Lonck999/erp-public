<script setup>
import UserInformation from "@/components/UserInformation.vue";
import { useStoreCheckIn } from "@/store/checkIn";
import { storeToRefs } from "pinia";
import { onMounted, onUnmounted, ref } from "vue";
import { computed } from "@vue/reactivity";
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";
import CheckInForm from "@/components/CheckIn/CheckInForm.vue";
import LightBox from "@/components/LightBox.vue";
import { resetEvent } from "@/assets/js/common";

// out title
defineProps({
  title: String,
});

// route
const route = useRoute();
const router = useRouter();
const pageNow = route.name;
const actionNow = computed(() => {
  switch (route.name) {
    case "CheckInHistoryEdit":
      return "Edit";
    case "CheckInHistoryAdd":
      return "Add";
    case "CheckInHistoryView":
      return "View";
    case "CheckInHistoryCopy":
      return "Copy";
    default:
      break;
  }
});

const companyId = Number(route.params.companyId);
const clocktimeId = Number(route.params.clocktimeId);

// store clocktime
const store = useStoreCheckIn();
const {
  data_historyTime,
  options_init: data_options,
  res_checkIn,
} = storeToRefs(store);
const { getClocktimeHistoryAsync } = store;
const showLightBox = ref(false);
const resetEventValue = ref(0);

onMounted(async () => {});

onBeforeRouteLeave(async(to)=>{
  // 該事件在跳轉時執行
  const whitelist = [
    "CheckInList",
    "CheckInAdd",
    "CheckInView",
    "CheckInEdit",
    "CheckInEmployeeEdit",
    "CheckInHistoryList",
    "CheckInHistoryEdit",
    "CheckInHistoryAdd",
    "CheckInHistoryView",
    "CheckInHistoryCopy",
  ];
  // 設置白名單，訪問以下的名稱就可以保留搜尋條件
  if (
    whitelist.indexOf(to.name) === -1
  ) {
    // 如果不在白名單，就直接reset
    await resetEvent("checkIn");
  }
});

const reset = async () => {
  resetEventValue.value++;
  // document.querySelector("body").classList.add("loading")
  // if (actionNow.value === "Edit") {
  //   await getClocktimeHistoryAsync();
  //   transHistoryData(data_historyTime.value.info, data_options.value);
  // } else {
  //   store.$reset();
  // }
  // document.querySelector("body").classList.remove("loading")
};

function transHistoryData(source, target) {
  Object.keys(target).map((key) => {
    if (key === "flexible") {
      target.flexible = !!(
        source.flexibleEarlieMinute || source.flexibleMinute
      );
    }
    if (key === "workOvertimeMonthlyLimit") {
      target.monthTotalHour1 = source[key];
      target.monthTotalHour2 = source[key];
      target.monthTotalHour3 = source[key];
    }
    if (key === "workOvertimeDailyLimit") {
      if (!!source[key]) {
        target.opt_workOvertimeDailyLimit = source[key];
      }
    }
    if (key === "workOvertimeFirstDate") {
      if (!!source[key]) {
        target.opt_workOvertimeFirstDate = source[key];
      }
    }
    if (key === "workOvertimeSeasonFirstMonth") {
      if (!!source[key]) {
        target.opt_workOvertimeSeasonFirstMonth = source[key];
      }
    }
    if (key === "workOvertimeSeasonlyLimit") {
      if (!!source[key]) {
        target.opt_workOvertimeSeasonlyLimit = source[key];
      }
    }
    if (key === "clockType") {
      target.clockTypeList = source[key].split(",");
      return;
    }
    if (key === "breaktimeHour") {
      if (!!source[key]) {
        target.opt_breaktimeHour = source[key];
        target.breaktimeHourStatus = true;
      }
    }
    if (key === "correctionHour") {
      if (source[key]) {
        target.opt_correctionHour = source[key];
      }
    }
    if (key === "spillOverMinute") {
      if (source[key]) {
        target.opt_spillOverMinute = source[key];
      }
    }
    if (key === "earlyClock") {
      target.earlyAlert = !!source[key];
      if (!!source[key]) {
        // target.earlyAlert = true;
        target.opt_earlyClock = source[key];
      }
    }
    if (key === "lateClock") {
      target.lateAlert = !!source[key];
      if (!!source[key]) {
        // target.lateAlert = true;
        target.opt_lateClock = source[key];
      }
    }
    if (key === "overParttimeHour") {
      if (!!source[key]) {
        target.opt_overParttimeHour = source[key];
      }
    }
    if (key === "workovertimeMoneyType") {
      if (!!source[key]) {
        target.opt_workovertimeMoneyType = source[key];
      }
    }
    if (key === "clockAmendTimeLimit") {
      if (source[key]) {
        target.clockAmendTimeLimitType = true;
        target.opt_clockAmendTimeLimit = source.clockAmendTimeLimit;
      }
    }
    if (key === "clockAmendCountLimit") {
      if (source[key]) {
        target.clockAmendCountLimitType = true;
        target.opt_clockAmendCountLimit = source.clockAmendCountLimit;
      }
    }

    if (source[key] === undefined) return;

    target[key] = source[key];
  });
}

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
</script>

<template>
  <LightBox :lightBoxSwitch="showLightBox" :small="true">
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
        <template v-else-if="res_checkIn.status && actionNow === 'Copy'">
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
        :to="{
          name: 'CheckInHistoryList',
          params: {
            companyId: companyId,
            clocktimeId: clocktimeId,
          },
        }"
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
      :historyMode="true"
      @showLightBox="showLightBoxEvent"
      :reset="resetEventValue"
    />

    <div class="btn_box jcc">
      <button
        type="submit"
        form="checkIn_form"
        class="btn yellow img_w16 l_size"
        v-if="pageNow !== 'CheckInHistoryView'"
      >
        <img src="@/assets/img/icon/save.svg" />
        存檔
      </button>
      <button
        class="btn gray l_size"
        @click="reset()"
        v-if="pageNow === 'CheckInHistoryEdit'"
      >
        <img src="@/assets/img/icon/restore.svg" />
        重設
      </button>
      <router-link
        :to="{
          name: 'CheckInHistoryList',
          params: {
            companyId: companyId,
            clocktimeId: clocktimeId,
          },
        }"
        class="btn gray l_size"
      >
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </router-link>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/scss/parameter" as *;

// .table_box {
//   margin-top: 2.5rem;
// }

// .datePicker {
//   :deep(.dp__input_wrap) {
//     &:focus {
//       border-color: unset;
//     }
//   }

//   :deep(.dp__input) {
//     padding: 0.75rem 2rem 0.75rem 1.25rem;
//     border: 2px solid $C_GRAY_D1;
//     border-radius: 0.5rem;
//     font-family: inherit;

//     &:focus {
//       color: unset;
//       border-color: C_GRAY_D1;
//       border-width: 2px;
//     }

//     &:hover {
//       border-color: $C_GRAY_D1;
//     }
//   }

//   :deep(.dp__input_icon) {
//     left: auto;
//     right: 1rem;
//     display: flex;
//     width: 1.125rem;
//     height: 1.125rem;
//     color: rgba($C_MAIN_FONT, 0.6);
//   }
// }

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
