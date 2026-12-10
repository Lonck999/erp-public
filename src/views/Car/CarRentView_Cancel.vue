<script setup>
import { ref, watch, onMounted, onUnmounted } from "vue";
import { onBeforeRouteLeave, useRoute, useRouter } from "vue-router";
import { computed } from "@vue/reactivity";
import { storeToRefs } from "pinia";

import { useStoreDropdowns } from "@/store/dropdowns";
import { useCarRentStore } from "@/store/rent/rent_car";
import { useCarStore } from "@/store/car";

import { format, dateFactory } from "@/assets/js/common.js";
import { useStoreLeave } from "@/store/leave";
import { useStoreEmployee } from "@/store/employee";

import { getBase64, resetEvent } from "@/assets/js/common.js";

// 3rd party plugin
import { Form, Field } from "vee-validate";

import ShowSvg from "@/components/ShowSvg.vue";
import UserInformation from "@/components/UserInformation.vue";
import LightBox from "@/components/LightBox.vue";

defineProps({ title: String, isView: Boolean });

const router = useRouter();
const route = useRoute();

const store_dropdown = useStoreDropdowns();
const { dropdown_car } = storeToRefs(store_dropdown);
const { getDropdownCar, getDropdownGasTank } = store_dropdown;

const store_car = useCarStore();
const { getCarTypeById } = store_car;
const { data_get: data_currentCar } = storeToRefs(store_car);

const store_rentCar = useCarRentStore();
const { param_post, data_get, data_getCarRentDeleted } =
  storeToRefs(store_rentCar);
const { getCarRent, getCarRentDeleted } = store_rentCar;

const id_rent = Number(route.params.id_rent);
const id_cancel = Number(route.params.id_cancel);

const data_rent = ref({});
const data_drop = ref({});

onMounted(async () => {
  document.querySelector("body").classList.add("loading");

  await Promise.all([
    getDropdownCar(),
    getCarRent(id_rent),
    getDropdownGasTank(),
    getCarRentDeleted(id_cancel),
  ]);
  await getCarTypeById(data_get.value.info.carId);
  dataTrans();

  document.querySelector("body").classList.remove("loading");
});

function dataTrans() {
  data_rent.value = data_get.value.info;

  const { date: rentStart_date, time: rentStart_time } = _dateTrans(
    data_get.value.info.rentStartTime
  );
  const { date: rentEnd_date, time: rentEnd_time } = _dateTrans(
    data_get.value.info.rentEndTime
  );
  date_rentStart.value = rentStart_date;
  time_rentStart.value = rentStart_time;
  date_rentEnd.value = rentEnd_date;
  time_rentEnd.value = rentEnd_time;

  if (data_get.value.info.dropOffCarApply) {
    data_drop.value = data_get.value.info.dropOffCarApply;
    const { date: drop_date, time: drop_time } = _dateTrans(
      data_get.value.info.dropOffCarApply.dropOffTime
    );
    date_drop.value = drop_date;
    time_drop.value = drop_time;
  }

  // -------------------
  function _dateTrans(source) {
    const split = source.split("T");
    const timeSplit = split[1].split(":");

    return { date: split[0], time: `${timeSplit[0]}:${timeSplit[1]}` };
  }
}

onUnmounted(async () => {
  data_get.value = {};
  data_currentCar.value = {};
});

onBeforeRouteLeave((to, from) => {
  if (to.name !== "CarRentList") {
    sessionStorage.removeItem("paramGet_carRentList");
  }

  if (to.name !== "WorkflowItem_Rent") {
    sessionStorage.removeItem("paramGet_workflowItem_rent");
  }

  sessionStorage.removeItem("car_approver");
});

const date_rentStart = ref();
const date_rentEnd = ref();
const time_rentStart = ref();
const time_rentEnd = ref();

const date_drop = ref();
const time_drop = ref();

const carMiles = computed(() => {
  return data_currentCar.value?.info?.currentDrive ?? "-"
});

const fellowPassengers = computed(() => {
  const peoples = [];
  if (data_rent.value?.fellowPassengers?.length > 0) {
    data_rent.value?.fellowPassengers?.forEach(item => peoples.push(item.employeeName.split("-")[1]));
     return peoples.join(', ');
  }
  return "-";
});

// ----------------
const hasRejectRemark = computed(() => {
  const result = data_get.value?.info?.rentWorkflowItemDetails?.find(
    (item) => item.rejectRemark
  );

  return result;
});

// lightbox -------
const showLightBox = ref(false);
const message_error = ref("");
</script>

<template>
  <div class="content_box">
    <UserInformation />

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

    <p class="out_title">{{ title }}</p>

    <div class="content_main mt_0">
      <div class="label_form disabledShow">
        <!-- 申請人 -->
        <div class="row_type">
          <div class="row_title d_rwd_none">註銷原因</div>
          <div class="row_content">
            <div class="textarea_box full">
              <label>
                <!-- :value="
                      store.resultWorkflowCancel.info?.workflowCancelRemark
                    " -->
                <textarea
                  cols="30"
                  rows="10"
                  :value="data_getCarRentDeleted.info?.cancelRemark"
                ></textarea>
                <b class="title">註銷原因</b>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>

    <p class="out_title">簽核進度</p>

    <div class="flow_table_box">
      <table>
        <thead>
          <tr>
            <th class="status"></th>
            <th class="nowrap">簽核角色</th>
            <th class="nowrap">簽核者</th>
            <th class="tc">簽核時間</th>
            <th class="nowrap tc flow">簽核</th>
            <th v-if="hasRejectRemark">駁回原因</th>
          </tr>
        </thead>

        <tbody>
          <tr
            v-for="(item, id) in data_getCarRentDeleted.info
              ?.rentWorkflowItemDetails"
            :key="item.flowRoleId"
          >
            <td
              class="status"
              :class="
                item.isApprove !== null
                  ? 'computed'
                  : data_getCarRentDeleted.info?.rentWorkflowItemDetails[id - 1]
                      ?.isApprove === true
                  ? 'edit'
                  : 'none'
              "
              :data-id="id"
            >
              <b></b>
            </td>
            <td class="nowrap flow_role">{{ item.flowRoleName }}</td>
            <td class="nowrap workflow_role" :data-role="item.flowRoleName">
              {{ item.employeeName }}
            </td>
            <td class="tc" :class="item.workflowDate ? 'flow_time' : null">
              {{
                item.workflowDate
                  ? dateFactory.dateFormatWithZero(new Date(item.workflowDate))
                  : ""
              }}
              {{
                item.workflowDate
                  ? dateFactory.timeFormatWithZeroDeleteSec(
                      new Date(item.workflowDate)
                    )
                  : ""
              }}
            </td>
            <td
              class="nowrap flow tc"
              :class="item.isApprove ? 'green' : 'red'"
            >
              <span>{{
                item.isApprove
                  ? "同意"
                  : item.isApprove === false
                  ? "駁回"
                  : "尚未簽核"
              }}</span>
            </td>
            <td class="reason" v-if="hasRejectRemark">
              {{ item.rejectRemark }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <Form
      class="content_main stop_event"
      id="form_addCarRent"
      name="form_addCarRent"
    >
      <div class="label_form">
        <!-- 開始 / 結束時間 -->
        <div class="row_type">
          <div class="row_title d_rwd_none">*開始時間</div>
          <div class="row_content c3">
            <div class="text_box">
              <label class="text_main">
                <input type="text" v-model="date_rentStart" required />
                <b class="title">開始日期</b>
              </label>
            </div>

            <div class="text_box">
              <label class="text_main">
                <input type="text" v-model="time_rentStart" required />
                <b class="title">開始時間</b>
              </label>
            </div>
          </div>
        </div>

        <div class="row_type">
          <div class="row_title d_rwd_none">*結束時間</div>
          <div class="row_content c3">
            <div class="text_box">
              <label class="text_main">
                <input type="text" v-model="date_rentEnd" required />
                <b class="title">結束日期</b>
              </label>
            </div>

            <div class="text_box">
              <label class="text_main">
                <input type="text" v-model="time_rentEnd" required />
                <b class="title">結束時間</b>
              </label>
            </div>
          </div>
        </div>

        <!-- 選擇車牌 -->
        <div class="row_type">
          <div class="row_title d_rwd_none">*選擇車輛</div>
          <div class="row_content c2 break gap_small">
            <div class="select_box">
              <label class="select_main">
                <Field
                  as="select"
                  name="carId"
                  required
                  v-model="data_rent.carId"
                >
                  <option value="" selected disabled>請選擇</option>
                  <template v-for="item in dropdown_car" :key="item.value">
                    <option :value="item.value">
                      {{ item.text }}
                    </option>
                  </template>
                </Field>

                <b class="title">車輛</b>
                <ShowSvg name="arrow_b" />
              </label>
            </div>
          </div>
        </div>

        <!-- 借車人員 -->
        <div class="row_type">
          <div class="row_title">借車人員</div>
          <div class="inline_title_box">
            <p class="inline_title">
              {{ data_rent?.applyName ?? '-' }}
            </p>
          </div>
        </div>

        <!-- 同車人員 -->
        <div class="row_type">
          <div class="row_title">同車人員</div>
          <div class="inline_title_box">
            <p class="inline_title">
              {{ fellowPassengers }}
            </p>
          </div>
        </div>

        <!-- 公里數 -->
        <div class="row_type">
          <div class="row_title">公里數</div>
          <div class="inline_title_box">
            <p class="inline_title">
              {{ carMiles }}
            </p>
          </div>
        </div>

        <!-- 申請說明 -->
        <div class="row_type">
          <div class="row_title d_rwd_none">申請說明</div>

          <div class="row_content">
            <div class="textarea_box full">
              <label>
                <textarea
                  as="textarea"
                  cols="30"
                  rows="10"
                  v-model="data_rent.applyRemark"
                  maxlength="200"
                ></textarea>

                <b class="title">申請說明 </b>

                <span class="textCount">
                  {{ data_rent.applyRemark?.length ?? 0 }} / 200
                </span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </Form>

    <div class="btn_box jcc">
      <button type="button" class="btn gray l_size" @click="$router.go(-1)">
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </button>
    </div>
  </div>
</template>
