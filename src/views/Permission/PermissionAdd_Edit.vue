<script setup>
import UserInformation from "@/components/UserInformation.vue";
import LightBox from "@/components/LightBox.vue";
import { ref, onMounted, onUnmounted } from "vue";
import { usePermissionStore } from "@/store/permission/permission";
import { useStoreDropdowns } from "@/store/dropdowns";

import { storeToRefs } from "pinia";
import { useRoute, useRouter } from "vue-router";
import { computed } from "@vue/reactivity";
import { routeRefresh } from "@/assets/js/common";
const props = defineProps(["title"]);

const store = usePermissionStore();
const { param, editParam } = storeToRefs(store);
const {
  alphaSort,
  storeEditParamInitial,
  getDropdownPermissionMenuAsync,
  getPermissionAsyncEdit,
  postPermissionAsync,
  putPermissionAsync,
  storeParamInitial,
} = store;

const storeCommon = useStoreDropdowns();
const { resultDropdownCompany, dropdownCompanyParam } =
  storeToRefs(storeCommon);
const { actionGetDropdownCompanyAsync } = storeCommon;

const route = useRoute();
const router = useRouter();
const pageName = computed(() => route.name);
const erpUserInfo = JSON.parse(localStorage.getItem("erpUserInfo"));
const showAdminBox = computed(() => {
  if (erpUserInfo.isEnterpriseAdmin && pageName.value === "PermissionAdd")
    return true;
  if (erpUserInfo.isEnterpriseAdmin && editParam.value.isEnterpriseAdmin)
    return true;

  return false;
});

onMounted(async () => {
  document.querySelector("body").classList.add("loading");
  // store.$reset();
  // storeCommon.$reset();
  param.value.permissionId = route.params.id;
  await Promise.all([
    actionGetDropdownCompanyAsync(),
    getDropdownPermissionMenuAsync(),
  ]);


  if (
    pageName.value === "PermissionView" ||
    pageName.value === "PermissionEdit"
  ) {
    // admin
    if (erpUserInfo.isEnterpriseAdmin) param.value.isEnterpriseAdmin = null;
    await getPermissionAsyncEdit();
  } else {
    alphaSort(editParam.value.menuPermissions);
  }

  document.querySelector("body").classList.remove("loading");
});

onUnmounted(() => {
  // 該事件在跳轉時執行
  const whitelist = [
    "Permission",
    "PermissionAdd",
    "PermissionEdit",
    "PermissionView",
    "PermissionEmployee",
    "PermissionEmployeeEdit",
  ];
  // 設置白名單，訪問以下的名稱就可以保留搜尋條件
  if (
    whitelist.indexOf(router.options.history.state.current.split("/")[1]) === -1
  ) {
    sessionStorage.removeItem("storeData");
    // 跳轉到非白名單的頁面，移除儲存的搜尋條件
  }
  storeParamInitial();
  storeEditParamInitial();
});

const lv1AllClick = (checked, itemLv1) => {
  itemLv1.children.forEach((child) => (child.onSelect = checked));
  if (!checked) {
    itemLv1.children.forEach((child) => {
      lv2AllClick(checked, child);
      child.onSelectAll = false;
    });
  }
};

const lv1AllChange = (checked, itemLv1, itemLv2) => {
  // Top title checked
  let allChecked = null;
  itemLv1.children.forEach((child) => {
    if (child.onSelect) allChecked++;
  });
  itemLv1.onSelectAll = allChecked === itemLv1.children.length;

  if (!checked) {
    itemLv2.onSelectAll = false;
    lv2AllClick(checked, itemLv2);
  }
};

function lv2AllClick(checked, lv2Item) {
  if (checked) {
    if (lv2Item.hasCreate) lv2Item.isCreate = true;
    if (lv2Item.hasDelete) lv2Item.isDelete = true;
    if (lv2Item.hasExport) lv2Item.isExport = true;
    if (lv2Item.hasRead) lv2Item.isRead = true;
    if (lv2Item.hasUpdate) lv2Item.isUpdate = true;
    lv2Item.onSelect = true;
  } else {
    if (lv2Item.hasCreate) lv2Item.isCreate = false;
    if (lv2Item.hasDelete) lv2Item.isDelete = false;
    if (lv2Item.hasExport) lv2Item.isExport = false;
    if (lv2Item.hasRead) lv2Item.isRead = false;
    if (lv2Item.hasUpdate) lv2Item.isUpdate = false;
    lv2Item.onSelect = false;
  }
}

const lv2AllChange = (checked, lv2Item) => {
  if (checked) lv2Item.onSelect = true;

  let allLength = null;
  if (lv2Item.isCreate) allLength++;
  if (lv2Item.isDelete) allLength++;
  if (lv2Item.isExport) allLength++;
  if (lv2Item.isRead) allLength++;
  if (lv2Item.isUpdate) allLength++;

  if (!allLength) lv2Item.onSelect = false;
  if (allLength === lv2Item.onAllLength) {
    lv2Item.onSelectAll = true;
  } else {
    lv2Item.onSelectAll = false;
  }
};

const showRemind = (name) => {
  document.querySelector("body").classList.remove("loading");
  showLightBox.value = true;
  fetchResult.value = false;
  fetchErrorMsg.value =
    name === "companies" ? "請選取至少一家公司權限" : "請輸入權限群組名稱";
  window.scroll({
    top: 0,
    behavior: "smooth",
  });
};

const permissionSave = async () => {
  document.querySelector("body").classList.add("loading");
  const middle = [];
  let final = {};

  editParam.value.menuPermissions.forEach((lv1) => {
    if (lv1.children.length !== 0) {
      lv1.onSelect = false;
    } else {
      lv1.onSelect = lv1.onSelectAll;
    }

    lv1.children.forEach((lv2) => {
      if (lv2.onSelect) {
        lv1.onSelect = true;
        middle.push(lv2);
      }
    });

    if (lv1.onSelect) middle.push(lv1);
  });

  // format
  final.permissionName = editParam.value.permissionName;
  final.companies = editParam.value.companies;
  final.permissionId = editParam.value.permissionId;
  final.menuPermissions = JSON.parse(JSON.stringify(middle));
  final.menuPermissions.forEach((item) => delete item.children);
  final.isEnterpriseAdmin = editParam.value.isEnterpriseAdmin;

  if (final.permissionName === "") {
    return showRemind("permissionName");
  }

  if (final.companies.length === 0) {
    return showRemind("companies");
  }

  // api fetching
  if (pageName.value === "PermissionEdit") {
    const res = await putPermissionAsync(final);
    afterSetting(res);
  } else if (pageName.value === "PermissionAdd") {
    const res = await postPermissionAsync(final);
    afterSetting(res);
  }

  function afterSetting(res) {
    if (res.data.status) {
      fetchResult.value = true;
      routeRefresh(); // route permission refresh
    } else {
      fetchResult.value = false;
      fetchErrorMsg.value = res.data.errorMessage;
    }
    showLightBox.value = true;
  }

  document.querySelector("body").classList.remove("loading");
};

// LightBox Show Result
const showLightBox = ref(false);
const fetchResult = ref(false);
const fetchErrorMsg = ref();

// admin company
const adminModeChange = async () => {
  document.querySelector("body").classList.add("loading");
  const admin = editParam.value.isEnterpriseAdmin;
  if (admin) {
    dropdownCompanyParam.value.isAll = true;
  } else {
    dropdownCompanyParam.value.isAll = false;
  }

  await actionGetDropdownCompanyAsync();
  document.querySelector("body").classList.remove("loading");
};

const resetData = async () => {
  document.querySelector("body").classList.add("loading");
  if (
    pageName.value === "PermissionView" ||
    pageName.value === "PermissionEdit"
  ) {
    if (erpUserInfo.isEnterpriseAdmin) {
      param.value.isEnterpriseAdmin = null;
    }

    await Promise.all([
      getDropdownPermissionMenuAsync(),
      getPermissionAsyncEdit(),
    ]);
    // await getDropdownPermissionMenuAsync();
    // await getPermissionAsyncEdit();
  } else {
    editParam.value.permissionName = "";
    editParam.value.isEnterpriseAdmin = false;
    editParam.value.companies = [];
    await getDropdownPermissionMenuAsync();
    alphaSort(editParam.value.menuPermissions);
  }
  document.querySelector("body").classList.remove("loading");
  window.scroll({
    top: 0,
    behavior: "smooth",
  });
};
</script>

<template>
  <LightBox :lightBoxSwitch="showLightBox" :small="true" class="clock_jump">
    <div class="light_remind_text normal">
      <template v-if="fetchResult">
        <img src="@/assets/img/icon/check-mark.svg" />
        <p v-if="pageName === 'PermissionAdd'">新增成功</p>
        <p v-else>編輯成功</p>
      </template>
      <template v-else>
        <img src="@/assets/img/icon/warning.svg" />
        <p>{{ fetchErrorMsg }}</p>
      </template>
    </div>
    <div class="btn_box jcc">
      <router-link
        v-if="fetchResult"
        :to="{ name: 'Permission' }"
        class="btn deep l_size long_size"
      >
        返回列表
      </router-link>
      <p v-else class="btn deep l_size long_size" @click="showLightBox = false">
        重新設定
      </p>
    </div>
  </LightBox>

  <div class="content_box">
    <UserInformation />

    <p class="out_title">{{ props.title }}</p>
    <div class="content_main mt_0">
      <form class="label_form">
        <div v-if="showAdminBox" class="radio_box title supa">
          <div
            class="radio_main checkType"
            :class="{
              stop_eventForm: pageName !== 'PermissionAdd',
            }"
          >
            <label class="inputC&R">
              <input
                type="checkbox"
                v-model="editParam.isEnterpriseAdmin"
                @change="adminModeChange()"
              />
              <b></b>
              <span>Admin 權限</span>
            </label>
          </div>
        </div>

        <div class="text_box fullup">
          <label class="text_main">
            <input
              type="text"
              required=""
              name="cn_name"
              v-model="editParam.permissionName"
              :disabled="pageName === 'PermissionView'"
            />
            <b class="title">*權限群組名稱</b>
          </label>
        </div>
        <div class="switch_box">
          <p class="title">公司權限</p>
          <div
            class="basket c3"
            :class="{ disable: pageName === 'PermissionView' }"
          >
            <template
              v-for="company in resultDropdownCompany.infos"
              :key="company.value"
            >
              <label class="switch_type">
                <input
                  type="checkbox"
                  :value="company.value"
                  v-model="editParam.companies"
                />
                <b>
                  <span></span>
                </b>
                <span>{{ company.text }}</span>
              </label>
            </template>
          </div>
        </div>
      </form>
    </div>

    <div class="content_main grayBg">
      <ul class="accessControlBox">
        <template
          v-for="option in editParam.menuPermissions"
          :key="option.menuId"
        >
          <!-- papa option -->
          <li
            class="father"
            :class="{ disable: pageName === 'PermissionView' }"
          >
            <div class="radio_box title">
              <div class="radio_main checkType">
                <label class="inputC&R">
                  <input
                    type="checkbox"
                    v-model="option.onSelectAll"
                    @click="lv1AllClick($event.target.checked, option)"
                  />
                  <b></b>
                  <span>{{ option.menuName }}</span>
                </label>
              </div>
            </div>
          </li>

          <!-- option -->
          <li
            v-for="child in option.children"
            :key="child.menuId"
            :class="{ disable: pageName === 'PermissionView' }"
          >
            <div class="radio_box title">
              <div class="radio_main checkType">
                <label class="inputC&R">
                  <input
                    type="checkbox"
                    v-model="child.onSelect"
                    @change="lv1AllChange($event.target.checked, option, child)"
                  />
                  <b></b>
                  <span>{{ child.menuName }}</span>
                </label>
              </div>
            </div>

            <div class="operate">
              <template v-if="!child.only">
                <!-- <template> -->
                <label class="switch_type">
                  <input
                    type="checkbox"
                    v-model="child.onSelectAll"
                    @change="lv2AllClick($event.target.checked, child)"
                  />
                  <b><span></span></b>
                  <span>全部</span>
                </label>

                <label class="switch_type">
                  <template v-if="child.hasRead">
                    <input
                      type="checkbox"
                      v-model="child.isRead"
                      @change="lv2AllChange($event.target.checked, child)"
                    />
                    <b><span></span></b>
                    <span>檢視</span>
                  </template>
                </label>
                <label class="switch_type">
                  <template v-if="child.hasCreate">
                    <input
                      type="checkbox"
                      v-model="child.isCreate"
                      @change="lv2AllChange($event.target.checked, child)"
                    />
                    <b><span></span></b>
                    <span>新增</span>
                  </template>
                </label>
                <label class="switch_type">
                  <template v-if="child.hasUpdate">
                    <input
                      type="checkbox"
                      v-model="child.isUpdate"
                      @change="lv2AllChange($event.target.checked, child)"
                    />
                    <b><span></span></b>
                    <span>編輯</span>
                  </template>
                </label>
                <label class="switch_type">
                  <template v-if="child.hasDelete">
                    <input
                      type="checkbox"
                      v-model="child.isDelete"
                      @change="lv2AllChange($event.target.checked, child)"
                    />
                    <b><span></span></b>
                    <span>刪除</span>
                  </template>
                </label>
                <label class="switch_type">
                  <template v-if="child.hasExport">
                    <input
                      type="checkbox"
                      v-model="child.isExport"
                      @change="lv2AllChange($event.target.checked, child)"
                    />
                    <b><span></span></b>
                    <span>匯出</span>
                  </template>
                </label>
              </template>
            </div>
          </li>
        </template>
      </ul>
    </div>

    <div class="btn_box jcc">
      <a
        v-if="pageName !== 'PermissionView'"
        href="javascript:;"
        class="btn yellow img_w16 l_size"
        @click="permissionSave()"
      >
        <img src="@/assets/img/icon/save.svg" />
        存檔
      </a>
      <a
        v-if="pageName === 'PermissionEdit'"
        href="javascript:;"
        class="btn gray img_w16 l_size"
        @click="resetData"
      >
        <img src="@/assets/img/icon/restore.svg" />
        重設
      </a>
      <a href="javascript:;" class="btn gray l_size" @click="router.go(-1)">
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </a>
    </div>
  </div>
</template>

<style lang="scss" scoped src="@/assets/scss/premission.scss"></style>
