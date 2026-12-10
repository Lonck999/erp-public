<script setup>
import { onMounted, onUnmounted } from "vue";
import { storeToRefs } from "pinia";
import { useRoute } from "vue-router";

import UserInformation from "@/components/UserInformation.vue";

import { useEnterpriseData } from "@/store/enterprise";
import { format } from "@/assets/js/common.js";

//---------------------------------------------------------------
defineProps({ title: String });
const route = useRoute();
const currentCompanyId = JSON.parse(localStorage.getItem("erpUserInfo")).enterpriseId;

// store enterprise -------
const store_enterprise = useEnterpriseData();
const { data_getSubscribe, param_getSubscribe } = storeToRefs(store_enterprise);
const { getSubscribe, intParamGetSubscribe } = store_enterprise;

onMounted(async () => {
  param_getSubscribe.value.EnterpriseId = currentCompanyId;
  await Promise.all([getSubscribe()]);
  data_getSubscribe.value = data_getSubscribe.value.infos.find(
    (item) =>
      item.enterpriseSubscriptionId ===
      parseInt(route.params.enterpriseSubscriptionId)
  );
});

onUnmounted(async () => {
  intParamGetSubscribe();
});
</script>

<template>
  <div class="content_box">
    <UserInformation />
    <p class="out_title">{{ title }}</p>
    <div class="content_main mt_0">
      <div class="label_form">
        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              required
              :value="data_getSubscribe?.employeeAccount"
            />
            <b class="title">Admin 帳號</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              required
              :value="data_getSubscribe?.adminEmployeeName"
            />
            <b class="title">Admin 名稱</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              required
              :value="data_getSubscribe?.adminEmployeeEmail"
            />
            <b class="title">Admin 信箱</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input type="text" required :value="data_getSubscribe?.jobTitle" />
            <b class="title">Admin 職稱</b>
          </label>
        </div>
      </div>
      <p class="moses_line"></p>
      <div class="label_form">
        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              required
              :value="data_getSubscribe?.companyCountLimit"
            />
            <b class="title">子公司數限制</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              required
              :value="data_getSubscribe?.employeeCountLimit"
            />
            <b class="title">員工人數限制</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              required
              :value="data_getSubscribe?.subscriptTypeName"
            />
            <b class="title">訂閱類型</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              required
              :value="data_getSubscribe?.subscriptAmount"
            />
            <b class="title">訂閱金額</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              required
              :value="data_getSubscribe?.subscriptPaymentTypeName"
            />
            <b class="title">付款狀態</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              required
              :value="
                data_getSubscribe?.startTime
                  ? format(new Date(data_getSubscribe.startTime))
                  : ''
              "
            />
            <b class="title">開始時間</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              required
              :value="
                data_getSubscribe?.endTime
                  ? format(new Date(data_getSubscribe.endTime))
                  : ''
              "
            />
            <b class="title">結束時間</b>
          </label>
        </div>
      </div>
    </div>

    <div class="btn_box jcc">
      <a @click="$router.go(-1)" class="btn gray l_size">
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </a>
    </div>
  </div>
</template>
