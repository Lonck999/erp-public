<script setup>
import { usePermissionStore } from "@/store/permission/permission";
import { useStoreDropdowns } from "@/store/dropdowns";
import { storeToRefs } from "pinia";
import { onMounted, onUnmounted, ref, computed } from "vue";
import ShowSvg from "@/components/ShowSvg.vue";
import UserInformation from "@/components/UserInformation.vue";
import Pagination from "@/components/Pagination.vue";
import LightBox from "@/components/LightBox.vue";
import { routeInfo } from "@/assets/js/common";
import { useRouter } from "vue-router";

const props = defineProps(["title"]);

// route limit
const routeLimit = computed(() =>
  routeInfo.value.find((item) => item.menuName === "Permission")
);
const router = useRouter();

// pinia
const store = usePermissionStore();
// 除function以外，若需維持響應，請使用 storeToRefs() 包裝 store
const { param, storePermissionData, resultErrorMessage } = storeToRefs(store);
const { getPermissionAsync, storeParamInitial, deletePermissionAsync } = store;

// common store
const commonStore = useStoreDropdowns();
const { getResultDropdownCompany: companyDropdown } = storeToRefs(commonStore);
const { actionGetDropdownCompanyAsync: getCompanyDropdown } = commonStore;

// pagination
async function pageChange(goToPage) {
  document.querySelector("body").classList.add("loading");
  param.value.currentPage = goToPage;
  await getPermissionAsync();
  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
}

async function pageSizeChange(pageSize) {
  document.querySelector("body").classList.add("loading");
  param.value.pageSize = pageSize;
  param.value.currentPage = 1;
  await getPermissionAsync();
  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
}

// search
const searchText = ref("");
const searchClick = async () => {
  // param.value.keyword = searchText.value;
  document.querySelector("body").classList.add("loading");
  param.value.currentPage = 1;
  await getPermissionAsync();
  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
};

// sort
const sort = async (name, event) => {
  document.querySelector("body").classList.add("loading");
  const domClear = () => {
    document.querySelectorAll(".sort").forEach((e) => {
      e.classList.remove("sort_up");
      e.classList.remove("sort_down");
    });
  };

  param.value.orderBy = name;

  if (event.target.classList.contains("sort_down")) {
    domClear();
    event.target.classList.add("sort_up");
    param.value.isDesc = true;
  } else if (event.target.classList.contains("sort_up")) {
    domClear();
    param.value.isDesc = false;
    param.value.orderBy = "";
  } else {
    domClear();
    event.target.classList.add("sort_down");
    param.value.isDesc = false;
  }

  await getPermissionAsync();
  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);

  const sortArrayData = {
    index: null,
    className: "",
  };
  const sortArray = Array.from(document.querySelectorAll("tr:has(th.sort) th"));
  sortArrayData.index = sortArray.findIndex((e) => {
    return e.querySelector(".sort_down") || e.querySelector(".sort_up");
  });
  sortArrayData.className = param.value.isDesc ? "sort_up" : "sort_down";
  if (sortArrayData.index >= 0) {
    sessionStorage.setItem("sortData", JSON.stringify(sortArrayData));
  } else {
    sessionStorage.removeItem("sortData");
  }

  document.querySelector("body").classList.remove("loading");
};

// delete
const lightBoxSwitch = ref(false);
const deletePermissionId = ref();
const deleteBtn = (permissionId) => {
  deletePermissionId.value = permissionId;
  lightBoxSwitch.value = true;
};

const deleteConfirm = async () => {
  document.querySelector("body").classList.add("loading");
  await deletePermissionAsync(deletePermissionId.value);
  document.querySelector("body").classList.remove("loading");
  lightBoxSwitch.value = false;
  if (resultErrorMessage.value !== "") {
    remindLightBoxSwitch.value = true;
  } else {
    document.querySelector("body").classList.add("loading");
    await getPermissionAsync();
    amount_list.value = [];
    countFreeAmount(free_amount.value, amount_list.value);
    document.querySelector("body").classList.remove("loading");
  }
};

// 動態 c${ 1 ~ 4 } class 加入
const free_amount = ref();
const amount_list = ref([]);
function countFreeAmount(refBind, list) {
  refBind?.map((item) => list.push(item.children.length));
}

// erpUserInfo -------
const erpUserInfo = JSON.parse(localStorage.getItem("erpUserInfo"));

// errorMessage
const remindLightBoxSwitch = ref(false);
const routerLink = ref({ switch: false, permission: false });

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
    whitelist.indexOf(router.options.history.state.current.split("/")[1]) !== -1
  ) {
    // 判斷即將跳轉過去的路由名稱是否有在白名單內
    sessionStorage.setItem("storeData", JSON.stringify(param.value));
    // 設置sessionStorage(網頁關掉之後就會自己消失的localStorage)
  } else {
    sessionStorage.removeItem("storeData");
    sessionStorage.removeItem("sortData");
    // 跳轉到非白名單的頁面，移除儲存的搜尋條件
  }
  sessionStorage.removeItem("isReload");
  // 只要畫面一跳轉"isReload"就會被拿掉，重新整理不會觸發這件事
  storeParamInitial();
});

onMounted(async () => {
  document.querySelector("body").classList.add("loading");
  await getCompanyDropdown();
  if (commonStore.getResultDropdownCompany.infos.length === 0) {
    routerLink.value.switch = true;
    remindLightBoxSwitch.value = true;
    routerLink.value.permission = routeInfo.value.find(
      (item) => item.menuName === "CompanyList"
    )?.isCreate;
    store.resultErrorMessage = "查無公司資料，請先新增";
    document.querySelector("body").classList.remove("loading");
    return;
  }

  const storeData = JSON.parse(sessionStorage.getItem("storeData"));
  if (!sessionStorage.getItem("isReload") && storeData) {
    // 沒有"isReload" & storeData有東西的情況下才會執行
    sessionStorage.setItem("isReload", "set");
    // 設置"isReload"，用來判斷是否重新整理過
    param.value = storeData;
  }

  if (sessionStorage.getItem("sortData")) {
    const nowSortArray = JSON.parse(sessionStorage.getItem("sortData"));
    document
      .querySelector(
        `tr:has(th.sort) th:nth-child(${nowSortArray.index + 1}) span a`
      )
      .classList.add(nowSortArray.className);
  }

  await getPermissionAsync();
  countFreeAmount(free_amount.value, amount_list.value);

  document.querySelector("body").classList.remove("loading");
});
</script>

<template>
  <div class="content_box">
    <UserInformation />
    <LightBox :lightBoxSwitch="lightBoxSwitch" small>
      <div class="light_remind_text">
        <div class="remind_img">
          <img src="@/assets/img/clock/error.svg" class="bg" />
          <img src="@/assets/img/clock/error_in.svg" class="mark" />
        </div>
        是否要刪除資料?
      </div>
      <div class="btn_box jcc">
        <button class="btn yellow l_size" @click="deleteConfirm()">是</button>
        <button class="btn gray l_size" @click="lightBoxSwitch = false">
          否
        </button>
      </div>
    </LightBox>
    <LightBox :lightBoxSwitch="remindLightBoxSwitch" :small="true">
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/warning.svg" />
        <p>
          {{ store.resultErrorMessage }}
        </p>
      </div>
      <div class="btn_box jcc">
        <Router-link
          v-if="routerLink.switch"
          :to="{ name: routerLink.permission ? 'CompanyList' : 'Index' }"
          class="btn deep l_size long_size"
        >
          {{ routerLink.permission ? "前往公司資訊管理" : "返回首頁" }}
        </Router-link>
        <a
          v-else
          href="javascript:;"
          class="btn deep l_size long_size"
          @click="remindLightBoxSwitch = false"
        >
          關閉
        </a>
      </div>
    </LightBox>

    <p class="out_title">{{ props.title }}</p>
    <!-- <p class="out_title">權限管理</p> -->
    <div class="tool_box">
      <div class="search_box">
        <div class="select_box mobile_50">
          <label class="select_main">
            <select required v-model="param.companyId" @change="searchClick">
              <option :value="null">全部</option>
              <template
                v-for="company in companyDropdown.infos"
                :key="company.value"
              >
                <option :value="company.value">{{ company.text }}</option>
              </template>
            </select>
            <b class="title">公司名稱</b>
            <ShowSvg name="arrow_b"></ShowSvg>
          </label>
        </div>

        <div v-if="erpUserInfo.isEnterpriseAdmin" class="select_box mobile_50">
          <label class="select_main">
            <select
              required
              v-model="param.isEnterpriseAdmin"
              @change="searchClick"
            >
              <option :value="false">一般權限</option>
              <option :value="true">Admin 權限</option>
            </select>
            <b class="title">權限層級</b>
            <ShowSvg name="arrow_b"></ShowSvg>
          </label>
        </div>

        <div class="text_box">
          <label class="text_main">
            <input type="text" required v-model.trim="param.keyword" />
            <b class="title">請輸入關鍵字</b>
          </label>
        </div>
        <a href="javascript:;" class="btn search" @click="searchClick()">
          <img src="@/assets/img/icon/search.svg" />
          搜尋
        </a>
      </div>

      <div v-if="routeLimit.isCreate" class="btn_box listUse">
        <Router-link :to="{ name: 'PermissionAdd' }" class="btn yellow">
          <img src="@/assets/img/icon/add.svg" />
          新增
        </Router-link>
      </div>
    </div>

    <div
      class="table_box"
      :class="{ noDataTable: storePermissionData?.infos == 0 }"
    >
      <table>
        <thead>
          <tr>
            <th class="sort">
              <span
                >權限群組
                <a
                  href="javascript:;"
                  class="sort"
                  @click="sort('permissionName', $event)"
                >
                  <ShowSvg name="sort"></ShowSvg>
                </a>
                <!-- <b class="sort">
                  <a href="javascript:;" @click="sort('permissionName', false)" :class="{
                    focus: param.orderBy === 'permissionName' && param.isDesc === false,
                  }">
                    <ShowSvg name="arrow_t"></ShowSvg>
                  </a>
                  <a href="javascript:;" @click="sort('permissionName', true)" :class="{
                    focus: param.orderBy === 'permissionName' && param.isDesc === true,
                  }">
                    <ShowSvg name="arrow_b"></ShowSvg>
                  </a>
                </b> -->
              </span>
            </th>
            <th><span>權限</span></th>
            <th><span>適用公司 </span></th>
            <th class="from_tools"><span>操作</span></th>
          </tr>
        </thead>

        <tbody>
          <tr
            v-for="(item, index) in storePermissionData?.infos"
            :key="item.permissionId"
          >
            <td data-name="權限群組">{{ item.permissionName }}</td>
            <td data-name="權限">
              <div>
                <template v-for="itemLv2 in item.floorData">
                  <div class="menuPermission list">
                    <span class="first">{{ itemLv2.parent }}</span>
                    <div>
                      <template v-for="itemLv3 in itemLv2.son">
                        <span>{{ itemLv3.menuName }}</span>
                      </template>
                    </div>
                  </div>
                </template>
              </div>
            </td>
            <td data-name="適用公司">
              <div>
                <template
                  v-for="company in item.companies"
                  :key="company.value"
                >
                  <span class="company">
                    {{ company.text }}
                  </span>
                </template>
              </div>
            </td>
            <td class="from_tools" :class="`c${amount_list[index]}`">
              <div class="from_tools_box free_amount" ref="free_amount">
                <Router-link
                  v-if="routeLimit.isRead"
                  :to="{
                    name: 'PermissionView',
                    params: { id: item.permissionId },
                  }"
                  class="td_green"
                >
                  <ShowSvg name="detail"></ShowSvg>
                  檢視
                </Router-link>
                <!-- <router-link to="#" class="td_brown"> -->
                <Router-link
                  v-if="routeLimit.isUpdate"
                  :to="{
                    name: 'PermissionEdit',
                    params: { id: item.permissionId },
                  }"
                  class="td_brown"
                >
                  <ShowSvg name="edit"></ShowSvg>
                  編輯
                </Router-link>
                <a
                  v-if="routeLimit.isDelete"
                  href="javascript:;"
                  class="td_red"
                  @click="deleteBtn(item.permissionId)"
                >
                  <ShowSvg name="remove"></ShowSvg>
                  刪除
                </a>
                <Router-link
                  v-if="routeLimit.isRead"
                  :to="{
                    name: 'PermissionEmployee',
                    params: { id: item.permissionId },
                  }"
                  class="td_blue"
                >
                  <ShowSvg name="vacation"></ShowSvg>
                  名單
                </Router-link>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-if="storePermissionData?.infos == 0" class="noDataText"></div>
    <Pagination
      v-if="storePermissionData.totalCount > 0"
      :currentPage="param.currentPage"
      :pageSize="param.pageSize"
      :totalCount="storePermissionData.totalCount"
      @pageChange="pageChange"
      @pageSizeChange="pageSizeChange"
    />
  </div>
</template>

<style lang="scss" scoped src="@/assets/scss/premission.scss"></style>
