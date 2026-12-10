<script setup>
import ShowSvg from "@/components/ShowSvg.vue";
import UserInformation from "@/components/UserInformation.vue";
import { useStoreDropdowns } from "@/store/dropdowns";
import { useStoreCheckIn } from "@/store/checkIn";
import { storeToRefs } from "pinia";
import { onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
// 3rd party plugin
import DatePicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/src/VueDatePicker/style/main.scss";
import { useField } from "vee-validate";
import * as Yup from "yup";
import { computed } from "@vue/reactivity";

// out title
defineProps({
  title: String,
});

// route
const route = useRoute();
const router = useRouter();
const currentCompanyId = Number(route.params.companyId);
const currentClocktimeId = Number(route.params.clocktimeId);
const currentPage = route.name;

// store clocktime
const store = useStoreCheckIn();
const { param, getterClockTime } = storeToRefs(store);
const { getClocktimeAsync, putClocktimeAsync } = store;

// store dropdown
const commonStore = useStoreDropdowns();
const { getResultDropdownCompany: companyDropdown } = storeToRefs(commonStore);
const { actionGetDropdownCompanyAsync: getCompanyDropdown } = commonStore;


const clocktimeEdit = ref({});

onMounted(async () => {
  store.$reset()
  commonStore.$reset()
  await getCompanyDropdown();
  param.value.companyId = currentCompanyId;
});
</script>

<template>
  <div class="content_box">
    <UserInformation />

    <p class="out_title">{{ title }}</p>
    <div class="tool_box">
      <div class="search_box stop_event">
        <div class="select_box">
          <label class="select_main">
            <select required v-model="param.companyId">
              <option value="" disabled>公司名稱</option>
              <template
                v-for="company in companyDropdown?.infos"
                :key="company.value"
              >
                <option :value="company.value">{{ company.text }}</option>
              </template>
            </select>
            <b class="title">公司名稱</b>
          </label>
        </div>

        <div class="text_box">
          <label class="text_main">
            <input type="text" required :value="clocktimeEdit?.clocktimeName" />
            <b class="title">班別名稱</b>
          </label>
        </div>
        <p class="rwd_line"></p>
      </div>
    </div>

    <p class="out_title">歷程記錄</p>
    <div class="table_box">
      <table>
        <thead>
          <tr>
            <th><span>啟用日期</span></th>
            <th><span>停用日期</span></th>
            <th><span>生效日期</span></th>
          </tr>
        </thead>
        <tbody>
          <template v-for="data in 3" :key="data">
            <tr>
              <td data-name="班別名稱">API Data</td>
              <td data-name="打卡起訖">API Data</td>
              <td data-name="狀態">API Data</td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/scss/parameter" as *;

.row_type {
  .radio_box {
    padding: 1rem 0;
  }
}

.table_box {
  margin-top: 2.5rem;
}

.datePicker {
  :deep(.dp__input_wrap) {
    &:focus {
      border-color: unset;
    }
  }

  :deep(.dp__input) {
    padding: 0.75rem 2rem 0.75rem 1.25rem;
    border: 2px solid $C_GRAY_D1;
    border-radius: 0.5rem;
    font-family: inherit;

    &:focus {
      color: unset;
      border-color: C_GRAY_D1;
      border-width: 2px;
    }

    &:hover {
      border-color: $C_GRAY_D1;
    }
  }

  :deep(.dp__input_icon) {
    left: auto;
    right: 0.75rem;
    display: flex;
    width: 1rem;
    height: 1rem;
    color: rgba($C_MAIN_FONT, 0.6);
  }
}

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
</style>
