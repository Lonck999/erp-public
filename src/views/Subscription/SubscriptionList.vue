<script setup>
import { onMounted, onUnmounted, computed } from "vue";
import { storeToRefs } from "pinia";

import UserInformation from "@/components/UserInformation.vue";
import ShowSvg from "@/components/ShowSvg.vue";

import { useEnterpriseData } from "@/store/enterprise";
import { thousandTrans, routeInfo } from "@/assets/js/common.js";

import dayjs from "dayjs";

defineProps({ title: String });

const currentCompanyId = JSON.parse(localStorage.getItem("erpUserInfo")).enterpriseId;
const routeLimit = computed(() =>
  routeInfo.value.find((item) => item.menuName === "SubscriptionList")
);

// store enterprise -------
const store_enterprise = useEnterpriseData();
const { data_getSubscribe, param_getSubscribe } = storeToRefs(store_enterprise);
const { getSubscribe, intParamGetSubscribe } = store_enterprise;

onMounted(async () => {
  param_getSubscribe.value.EnterpriseId = currentCompanyId;
  await Promise.all([getSubscribe()]);
});

onUnmounted(async () => {
  intParamGetSubscribe();
});

const currentSubscribe = computed(() =>
  data_getSubscribe?.value.infos?.find((item) => item.subscriptStatus)
);

// admin account change -------
const sortedSubscribe = computed(() => {
  if (param_getSubscribe.value.AdminEmployeeId) {
    return data_getSubscribe.value.infos.filter(
      (item) =>
        item.adminEmployeeId === param_getSubscribe.value.AdminEmployeeId
    );
  } else {
    return data_getSubscribe.value.infos;
  }
});
</script>

<template>
  <div class="content_box">
    <UserInformation />
    <p class="out_title">目前訂閱</p>
    <div class="table_box scroll">
      <table>
        <thead>
          <tr>
            <th>Admin 帳號</th>
            <th>Admin 名稱</th>
            <th>Admin 職稱</th>
            <th>開通數量 (公司/員工)</th>
            <th>訂閱類型</th>
            <th>付款狀態</th>
            <th>訂閱期間</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="currentSubscribe">
            <td data-name="Admin 帳號">
              {{ currentSubscribe.employeeAccount }}
            </td>
            <td data-name="Admin 名稱">
              {{ currentSubscribe.adminEmployeeName }}
            </td>
            <td data-name="Admin 職稱">
              {{ currentSubscribe.jobTitle }}
            </td>
            <td data-name="開通數量 (公司/員工)">
              {{ currentSubscribe.companyCountLimit }} /
              {{ currentSubscribe.employeeCountLimit }}
            </td>
            <td data-name="訂閱類型">
              {{ currentSubscribe.subscriptTypeName }}
            </td>
            <td data-name="付款狀態">
              {{ thousandTrans(currentSubscribe.subscriptAmount) }} -
              {{ currentSubscribe.subscriptPaymentTypeName }}
            </td>
            <td data-name="訂閱期間">
              {{ dayjs(currentSubscribe.startTime).format("YYYY/MM/DD") }} ~
              {{ dayjs(currentSubscribe.endTime).format("YYYY/MM/DD") }}
            </td>
          </tr>
          <tr v-else>
            <td class="tc jcc none_title" colspan="7">--- 查無資料 ---</td>
          </tr>
        </tbody>
      </table>
    </div>

    <p class="out_title">{{ title }}</p>
    <div class="table_box scroll">
      <table>
        <thead>
          <tr>
            <th class="min_w_100">目前訂閱</th>
            <th>Admin 帳號</th>
            <th>Admin 名稱</th>
            <th>Admin 職稱</th>
            <th>開通數量 (公司/員工)</th>
            <th>訂閱類型</th>
            <th>付款狀態</th>
            <th>訂閱期間</th>
            <th class="from_tools" v-if="routeLimit?.isRead && sortedSubscribe?.length > 0">操作</th>
          </tr>
        </thead>
        <tbody>
          <template v-if="!!sortedSubscribe?.length">
            <tr
              v-for="sub in sortedSubscribe"
              :key="sub.enterpriseSubscriptionId"
            >
              <td data-name="目前訂閱" class="none_title">
                <div
                  v-if="sub.subscriptStatus"
                  class="radio_box title jcc disabled"
                >
                  <div class="radio_main checkType">
                    <label>
                      <input type="checkbox" disabled checked />
                      <b></b>
                    </label>
                  </div>
                </div>
              </td>
              <td data-name="Admin 帳號">
                {{ sub.employeeAccount }}
              </td>
              <td data-name="Admin 名稱">
                {{ sub.adminEmployeeName }}
              </td>
              <td data-name="Admin 職稱">
                {{ sub.jobTitle }}
              </td>
              <td data-name="開通數量 (公司/員工)">
                {{ sub.companyCountLimit }} /
                {{ sub.employeeCountLimit }}
              </td>
              <td data-name="訂閱類型">
                {{ sub.subscriptTypeName }}
              </td>
              <td data-name="付款狀態">
                {{ thousandTrans(sub.subscriptAmount) }} -
                {{ sub.subscriptPaymentTypeName }}
              </td>
              <td data-name="訂閱期間">
                {{ dayjs(sub.startTime).format("YYYY/MM/DD") }} ~
                {{ dayjs(sub.endTime).format("YYYY/MM/DD") }}
              </td>
              <td class="from_tools c1" v-if="routeLimit?.isRead && sortedSubscribe?.length > 0">
                <div class="from_tools_box free_amount">
                  <router-link
                    :to="{
                      name: 'SubscriptionView',
                      params: {
                        enterpriseSubscriptionId: sub.enterpriseSubscriptionId,
                      },
                    }"
                    class="td_green"
                  >
                    <ShowSvg name="detail"></ShowSvg>
                    檢視
                  </router-link>
                  <!-- <Router-link
                  v-if="routeLimit.isRead"
                  :to="{
                    name: 'PermissionView',
                    params: { id: item.permissionId },
                  }"
                  class="td_green"
                >
                  <ShowSvg name="detail"></ShowSvg>
                  檢視
                </Router-link> -->
                </div>
              </td>
            </tr>
          </template>

          <tr v-else>
            <td class="tc jcc none_title" colspan="9">--- 查無資料 ---</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
