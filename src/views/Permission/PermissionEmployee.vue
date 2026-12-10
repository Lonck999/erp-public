<script setup>
import Pagination from "@/components/Pagination.vue";
import ShowSvg from "@/components/ShowSvg.vue";
import UserInformation from "@/components/UserInformation.vue";
import { useStoreDropdowns } from "@/store/dropdowns";
import { usePermissionStore } from "@/store/permission/permission";
import { computed } from "@vue/reactivity";
import { storeToRefs } from "pinia";
import { onMounted, onUnmounted, ref } from "vue";
import { useRoute } from "vue-router";
import { routeInfo } from "@/assets/js/common";
import DepartmentSelect from "@/components/GetDepartmentData.vue";
import { useGeneral } from "@/store/general";
import { useRouter } from "vue-router";

// route limit
const routeLimit = computed(() =>
  routeInfo.value.find((item) => item.menuName === "Permission")
);

// store
const store = usePermissionStore();
const { param, storePermissionData, employeeParam, storeEmployeeData } =
  storeToRefs(store);
const {
  getPermissionAsync,
  getPermissionEmployeeAsync,
  deletePermissionEmployeeAsync,
  storeParamInitial,
  storeEmployeeParamInitial,
} = store;

// store dropdown
const commonStore = useStoreDropdowns();
const {
  resultDropdownCompany,
  dropdownDepartmentParam,
  resultDropdownDepartment,
} = storeToRefs(commonStore);
const { actionGetDropdownCompanyAsync, actionGetDropdownDepartmentAsync } =
  commonStore;

// store general
const { erpUserInfo } = storeToRefs(useGeneral());

// route
const route = useRoute();
const router = useRouter();
// const currentPermissionId = computed(() => Number(route.params.id));
const currentPermissionId = Number(route.params.id);

onMounted(async () => {
  // commonStore.$reset();
  document.querySelector("body").classList.add("loading");
  param.value.permissionId = currentPermissionId;
  employeeParam.value.permissionId = currentPermissionId;
  if (erpUserInfo.value.isEnterpriseAdmin) param.value.isEnterpriseAdmin = null;

  const storeEmployeeData = JSON.parse(
    sessionStorage.getItem("storeEmployeeData")
  );
  
  const departmentData = sessionStorage.getItem("departmentData");
  if (!sessionStorage.getItem("isReload") && storeEmployeeData) {
    employeeParam.value = storeEmployeeData;
    employeeParam.value.permissionId = currentPermissionId;
    companyDropdown.value = storeEmployeeData.companyId;
  }

  await actionGetDropdownCompanyAsync();
  await getPermissionAsync();
  await getPermissionEmployeeAsync();

  if (!sessionStorage.getItem("isReload") && departmentData) {
    // 沒有"isReload" & storeData有東西的情況下才會執行
    sessionStorage.setItem("isReload", "set");
    // 設置"isReload"，用來判斷是否重新整理過
    departmentNameSelect.value = JSON.parse(departmentData);
  }

  document.querySelector("body").classList.remove("loading");
});
onUnmounted(() => {
  // 該事件在跳轉時執行
  const whitelist = ["PermissionEmployee", "PermissionEmployeeEdit"];
  // 設置白名單，訪問以下的名稱就可以保留搜尋條件
  if (
    whitelist.indexOf(router.options.history.state.current.split("/")[1]) !== -1
  ) {
    // 判斷即將跳轉過去的路由名稱是否有在白名單內
    sessionStorage.setItem(
      "storeEmployeeData",
      JSON.stringify(employeeParam.value)
    );
    sessionStorage.setItem(
      "departmentData",
      JSON.stringify(departmentNameSelect.value)
    );
    // 設置sessionStorage(網頁關掉之後就會自己消失的localStorage)
  } else {
    if(router.options.history.state.current.split("/")[1] !== "Permission"){
      sessionStorage.removeItem("storeData");
    }
    sessionStorage.removeItem("storeEmployeeData");
    sessionStorage.removeItem("departmentData");
    // 跳轉到非白名單的頁面，移除儲存的搜尋條件
  }
  sessionStorage.removeItem("isReload");
  // 只要畫面一跳轉"isReload"就會被拿掉，重新整理不會觸發這件事
  storeParamInitial();
  storeEmployeeParamInitial(); // reset
});

// dropdown
const companyDropdown = ref(null);
const companyDropdownChange = async () => {
  document.querySelector("body").classList.add("loading");
  departmentNameSelect.value = [null];
  employeeParam.value.departmentId = null;
  employeeParam.value.companyId = companyDropdown.value;
  dropdownDepartmentParam.value.companyId = companyDropdown.value;
  await actionGetDropdownDepartmentAsync();
  await searchClick();
  document.querySelector("body").classList.remove("loading");
};

// sort
// :class="{
//   sort_up:
//     employeeParam.orderBy === 'companyName' &&
//     employeeParam.isDesc,
//   sort_down:
//     employeeParam.orderBy === 'companyName' &&
//     !employeeParam.isDesc,
// }"
// const sort = async (orderBy) => {
//   if (employeeParam.value.orderBy === "" && !employeeParam.value.isDesc) {
//     employeeParam.value.orderBy = orderBy;
//     employeeParam.value.isDesc = false;
//   } else if (
//     employeeParam.value.orderBy === orderBy &&
//     !employeeParam.value.isDesc
//   ) {
//     employeeParam.value.isDesc = true;
//   } else {
//     employeeParam.value.orderBy = "";
//     employeeParam.value.isDesc = false;
//   }

//   await getPermissionEmployeeAsync();
// };

const sort = async (name, event) => {
  document.querySelector("body").classList.add("loading");
  const domClear = () => {
    document.querySelectorAll(".sort").forEach((e) => {
      e.classList.remove("sort_up");
      e.classList.remove("sort_down");
    });
  };

  employeeParam.value.orderBy = name;

  if (event.target.classList.contains("sort_down")) {
    domClear();
    event.target.classList.add("sort_up");
    employeeParam.value.isDesc = true;
  } else if (event.target.classList.contains("sort_up")) {
    domClear();

    employeeParam.value.isDesc = false;
    employeeParam.value.orderBy = "";
  } else {
    domClear();
    event.target.classList.add("sort_down");
    employeeParam.value.isDesc = false;
  }

  await getPermissionEmployeeAsync();
  document.querySelector("body").classList.remove("loading");
};

// pagination
const pageChange = async (goToPage) => {
  document.querySelector("body").classList.add("loading");
  employeeParam.value.currentPage = goToPage;
  await getPermissionEmployeeAsync();
  document.querySelector("body").classList.remove("loading");
};
const pageSizeChange = async (pageSize) => {
  document.querySelector("body").classList.add("loading");
  employeeParam.value.pageSize = pageSize;
  employeeParam.value.currentPage = 1;
  await getPermissionEmployeeAsync();
  document.querySelector("body").classList.remove("loading");
};

// search
const searchClick = async () => {
  document.querySelector("body").classList.add("loading");
  employeeParam.value.currentPage = 1;
  await getPermissionEmployeeAsync();
  document.querySelector("body").classList.remove("loading");
};

// delete employee
const deleteEmployee = async (permissionId, employeeId) => {
  document.querySelector("body").classList.add("loading");
  await deletePermissionEmployeeAsync(permissionId, employeeId);
  await getPermissionEmployeeAsync();
  document.querySelector("body").classList.remove("loading");
};

const getDepartmentTreeData = (data) => {
  dropdownDepartmentList.value = data;
  let i = data.length;
  while (i--) i === 0 ? null : departmentNameSelect.value.push(null);
};
const departmentNameSelect = ref([null]);
const dropdownDepartmentList = ref([]);
const departmentEvent = async (selectId) => {
  document.querySelector("body").classList.add("loading");
  let nullSwitch;
  for (let i in departmentNameSelect.value) {
    if (nullSwitch) departmentNameSelect.value[i] = null;
    if (parseInt(departmentNameSelect.value[i]) === selectId) nullSwitch = true;
    if (departmentNameSelect.value[i] === null) {
      if (parseInt(i) === 0) employeeParam.value.departmentId = null;
      nullSwitch = true;
    } else {
      employeeParam.value.departmentId = parseInt(
        departmentNameSelect.value[i]
      );
    }
  }
  await searchClick();
  document.querySelector("body").classList.remove("loading");
};
</script>

<template>
  <div class="content_box">
    <UserInformation />
    <DepartmentSelect
      :companyId="companyDropdown"
      @departmentTree="getDepartmentTreeData"
    />

    <div class="out_title_box">
      <p class="out_title">群組資料</p>
    </div>
    <div class="table_box mb_3d75">
      <table>
        <thead>
          <tr>
            <th class="w_150"><span>群組權限 </span></th>
            <th><span>權限</span></th>
            <th><span>適用公司 </span></th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td data-name="權限群組">
              {{ storePermissionData.info?.permissionName }}
            </td>
            <td data-name="權限">
              <div>
                <template
                  v-for="item in storePermissionData.info?.menuPermissions"
                  :key="item.menuPermissionId"
                >
                  <span class="menuPermission">{{ item.menuName }}</span>
                </template>
                <p v-if="storePermissionData.info?.menuPermissions?.length < 1">
                  -
                </p>
              </div>
            </td>
            <td data-name="適用公司">
              <div>
                <template
                  v-for="item in storePermissionData.info?.companies"
                  :key="item.value"
                >
                  <span class="company">{{ item.text }}</span>
                </template>
                <p v-if="storePermissionData.info?.companies?.length < 1">-</p>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <p class="out_title">群組名單</p>

    <div class="tool_box">
      <div class="search_box">
        <div class="select_box l_size">
          <label class="select_main">
            <select
              required
              v-model="companyDropdown"
              @change="companyDropdownChange()"
            >
              <!-- <option value="" disabled>公司名稱</option> -->
              <option :value="null">全部</option>
              <template
                v-for="item in resultDropdownCompany.infos"
                :key="item.value"
              >
                <option :value="item.value">{{ item.text }}</option>
              </template>
            </select>
            <b class="title">公司名稱</b>
            <ShowSvg name="arrow_b"></ShowSvg>
          </label>
        </div>

        <template v-for="(select, id) in dropdownDepartmentList" :key="id">
          <div
            class="select_box m_rwd_0 mobile_50"
            v-if="
              id === 0 ||
              (departmentNameSelect[id - 1] && departmentNameSelect[0])
            "
          >
            <label class="select_main">
              <select
                required
                v-model="departmentNameSelect[id]"
                @change="departmentEvent(departmentNameSelect[id])"
              >
                <!-- <option value="" disabled>部門</option> -->
                <option :value="null" v-if="id === 0">全部</option>
                <option :value="null" v-else>無</option>
                <template
                  v-if="typeof select.length === 'number'"
                  v-for="(dropdownDepartment, optionId) in select"
                  :key="id"
                >
                  <option
                    :value="dropdownDepartment.value"
                    v-if="
                      dropdownDepartment.parentId ===
                      departmentNameSelect[id - 1]
                    "
                  >
                    {{ dropdownDepartment.text }}
                  </option>
                </template>
                <template v-else>
                  <option :value="select.value">
                    {{ select.text }}
                  </option>
                </template>
              </select>
              <b class="title">部門{{ id + 1 }}</b>
              <ShowSvg name="arrow_b" />
            </label>
          </div>
        </template>

        <!-- <div class="select_box m_rwd_0">
          <label class="select_main">
            v-model
            <select required v-model="employeeParam.departmentId">
              <option value="" disabled>部門</option>
              <option :value="null">全部</option>
              <template
                v-for="item in resultDropdownDepartment.infos"
                :key="item.value"
              >
                <option :value="item.value">{{ item.text }}</option>
              </template>
            </select>
            <b class="title">部門</b>
            <ShowSvg name="arrow_b"></ShowSvg>
          </label>
        </div> -->

        <p class="rwd_line"></p>

        <div class="text_box">
          <label class="text_main">
            <input type="text" required v-model.trim="employeeParam.keyword" />
            <b class="title">請輸入關鍵字</b>
          </label>
        </div>
        <a href="javascript:;" class="btn search" @click="searchClick()">
          <img src="@/assets/img/icon/search.svg" />
          搜尋
        </a>
      </div>

      <div class="btn_box listUse">
        <router-link
          v-if="routeLimit.isUpdate"
          :to="{
            name: 'PermissionEmployeeEdit',
            params: { id: currentPermissionId },
          }"
          class="btn yellow"
        >
          <ShowSvg name="edit"></ShowSvg>
          編輯
        </router-link>
        <router-link
          :to="{
            name: 'Permission',
          }"
          class="btn gray"
        >
          <img src="@/assets/img/icon/turn-back.svg" />
          返回
        </router-link>
      </div>
    </div>

    <div class="table_box">
      <table>
        <thead>
          <tr>
            <th>
              <span
                >所屬公司
                <a
                  href="javascript:;"
                  class="sort"
                  @click="sort('companyName', $event)"
                >
                  <ShowSvg name="sort"></ShowSvg>
                </a>
              </span>
            </th>
            <th>
              <span>
                部門
                <a
                  href="javascript:;"
                  class="sort"
                  @click="sort('departmentName', $event)"
                >
                  <ShowSvg name="sort"></ShowSvg>
                </a>
              </span>
            </th>
            <th>
              <span>
                員編
                <a
                  href="javascript:;"
                  class="sort"
                  @click="sort('employeeCode', $event)"
                >
                  <ShowSvg name="sort"></ShowSvg>
                </a>
              </span>
            </th>
            <th>
              <span>
                姓名
                <a
                  href="javascript:;"
                  class="sort"
                  @click="sort('employeeName', $event)"
                >
                  <ShowSvg name="sort"></ShowSvg>
                </a>
              </span>
            </th>
            <!-- <th class="from_tools">
              <span>操作</span>
            </th> -->
          </tr>
        </thead>

        <tbody>
          <tr
            v-for="employee in storeEmployeeData.infos"
            :key="employee.employeeId"
          >
            <td data-name="所屬公司">{{ employee.companyName }}</td>
            <td data-name="部門">{{ employee.departmentName }}</td>
            <td data-name="員編">{{ employee.employeeCode }}</td>
            <td data-name="姓名">{{ employee.employeeName }}</td>
            <!-- <td class="from_tools c1">
              <div class="from_tools_box">
                <a
                  v-if="routeLimit.isDelete"
                  href="javascript:;"
                  class="td_red"
                  @click="
                    deleteEmployee(
                      employeeParam.permissionId,
                      employee.employeeId
                    )
                  "
                >
                  <ShowSvg name="remove"></ShowSvg>
                  刪除
                </a>
              </div>
            </td> -->
          </tr>
        </tbody>
      </table>
    </div>
    <div v-if="!storeEmployeeData?.infos?.length" class="noDataText"></div>

    <Pagination
      v-if="storeEmployeeData.totalCount > 0"
      :currentPage="employeeParam.currentPage"
      :pageSize="employeeParam.pageSize"
      :totalCount="storeEmployeeData.totalCount"
      @pageChange="pageChange"
      @pageSizeChange="pageSizeChange"
    />
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/scss/premission.scss";
main {
  .content_box {
    .tool_box {
      // margin: 1.25rem 0;
    }
  }
}

// .table_box {
//   thead {
//     tr.twoThree50 {
//       th:first-of-type{
//         width: 150px;
//       }

//       th:nth-of-type(2),
//       th:nth-of-type(3) {
//         width: 50%;
//       }
//     }
//   }
// }
</style>
