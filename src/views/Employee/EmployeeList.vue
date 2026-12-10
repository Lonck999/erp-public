<template>
  <div class="content_box">
    <UserInformation />
    <LightBox :lightBoxSwitch="lightBoxSwitch" :small="true">
      <div class="light_remind_text">
        <div class="remind_img">
          <img src="@/assets/img/clock/error.svg" class="bg" />
          <img src="@/assets/img/clock/error_in.svg" class="mark" />
        </div>
        是否要{{ deleteShowMessage ? "停用" : "啟用" }}該員工資料?
      </div>
      <div class="btn_box jcc">
        <button class="btn yellow l_size" @click="deleteData">是</button>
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
        <router-link
          v-if="routerLink.switch"
          :to="{ name: routerLink.permission ? 'CompanyList' : 'Index' }"
          class="btn deep l_size long_size"
        >
          {{ routerLink.permission ? "前往公司資訊管理" : "返回首頁" }}
        </router-link>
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
    <p class="out_title">{{ title }}</p>

    <div class="tool_box">
      <div class="search_box">
        <div
          class="select_box l_size"
          :class="{ m_rwd_0: dropdownDepartmentList.length < 1 }"
        >
          <label class="select_main">
            <select
              required
              v-model="companyNameSelect"
              @change="companyNameChange"
            >
              <!-- <option value="" disabled>公司名稱</option> -->
              <option :value="null">全部</option>
              <template
                v-for="(dropdownCompany, id) in storeDropdowns
                  .resultDropdownCompany.infos"
                :key="id"
              >
                <option :value="dropdownCompany.value">
                  {{ dropdownCompany.text }}
                </option>
              </template>
            </select>
            <b class="title">公司名稱</b>
            <ShowSvg name="arrow_b" />
          </label>
        </div>
        <template v-for="(select, id) in dropdownDepartmentList" :key="id">
          <div
            class="select_box"
            :class="{
              m_rwd_0:
                !store.selectValue[id] ||
                id + 1 === dropdownDepartmentList.length,
            }"
            v-if="
              id === 0 || (store.selectValue[id - 1] && store.selectValue[0])
            "
          >
            <label class="select_main">
              <select
                required
                v-model="store.selectValue[id]"
                @change="departmentEvent(store.selectValue[id])"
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
                      dropdownDepartment.parentId === store.selectValue[id - 1]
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
        <div class="text_box">
          <label class="text_main">
            <input type="text" required v-model.trim="searchText" />
            <b class="title">請輸入關鍵字</b>
          </label>
        </div>
        <a href="javascript:;" class="btn search" @click="changeKeyword">
          <ShowSvg name="search" />
          搜尋
        </a>
      </div>

      <div class="btn_box listUse">
        <template v-if="routeLimit.isCreate">
          <router-link
            :to="{
              name: 'EmployeeAdd',
            }"
            class="btn yellow"
          >
            <ShowSvg name="plus" />
            新增
          </router-link>
        </template>
        <template v-if="routeLimit.isExport">
          <a href="javascript:;" class="btn green" @click="exportEvent">
            <ShowSvg name="export" />
            匯出
          </a>
        </template>
      </div>
    </div>
    <div
      class="table_box scroll"
      :class="{ noDataTable: store.resultEmployee.infos == 0 }"
    >
      <table>
        <thead>
          <tr>
            <th class="sort">
              <span>
                所屬公司
                <SortBtn
                  :situation="
                    store.employeeParam.isDesc === false
                      ? '02'
                      : store.employeeParam.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'companyName'"
                  :apiSortName="store.employeeParam.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th class="sort">
              <span>
                部門
                <SortBtn
                  :situation="
                    store.employeeParam.isDesc === false
                      ? '02'
                      : store.employeeParam.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'departmentName'"
                  :apiSortName="store.employeeParam.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th class="sort">
              <span>
                權限
                <SortBtn
                  :situation="
                    store.employeeParam.isDesc === false
                      ? '02'
                      : store.employeeParam.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'jobTitle'"
                  :apiSortName="store.employeeParam.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th class="sort">
              <span>
                員編
                <SortBtn
                  :situation="
                    store.employeeParam.isDesc === false
                      ? '02'
                      : store.employeeParam.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'employeeCode'"
                  :apiSortName="store.employeeParam.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th class="sort">
              <span>
                姓名
                <SortBtn
                  :situation="
                    store.employeeParam.isDesc === false
                      ? '02'
                      : store.employeeParam.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'employeeName'"
                  :apiSortName="store.employeeParam.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th class="sort">
              <span>
                帳號
                <SortBtn
                  :situation="
                    store.employeeParam.isDesc === false
                      ? '02'
                      : store.employeeParam.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'employeeAccount'"
                  :apiSortName="store.employeeParam.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th class="sort">
              <span>
                狀態
                <SortBtn
                  :situation="
                    store.employeeParam.isDesc === false
                      ? '02'
                      : store.employeeParam.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'status'"
                  :apiSortName="store.employeeParam.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th class="from_tools">
              <span>操作</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(data, id) in store.resultEmployee.infos" :key="id">
            <td data-name="所屬公司">{{ data.companyName }}</td>
            <td data-name="部門">{{ data.departmentName }}</td>
            <td data-name="權限">{{ data.permissionName }}</td>
            <td data-name="員編">{{ data.employeeCode }}</td>
            <td data-name="姓名" class="keep">{{ data.employeeName }}</td>
            <td data-name="帳號">{{ data.employeeAccount }}</td>
            <td
              data-name="狀態"
              :class="
                showStatus(data?.status, data?.isComfirm, data?.isApprove)
                  ?.className
              "
            >
              {{
                showStatus(data?.status, data?.isComfirm, data?.isApprove)
                  ?.statusText
              }}
            </td>
            <td class="from_tools" :class="`c${amount_list[id]}`">
              <div
                ref="free_amount"
                class="from_tools_box free_amount"
                :class="{ jcc: !data.status }"
              >
                <router-link
                  v-if="
                    routeLimitWorkflowItem?.isRead &&
                    (showStatus(data?.status, data?.isComfirm, data?.isApprove)
                      ?.statusText === '駁回' ||
                      showStatus(data?.status, data?.isComfirm, data?.isApprove)
                        ?.statusText === '簽核中')
                  "
                  :to="{
                    name: 'EmployeeWorkflowItemView',
                    params: {
                      applyId: data.employeeApplyId,
                      itemId: data.workflowItemId,
                      companyId: data.companyId,
                    },
                  }"
                  class="td_green"
                >
                  <ShowSvg name="detail" />
                  檢視
                </router-link>
                <router-link
                  v-else-if="routeLimit.isRead"
                  :to="{
                    name: 'EmployeeView',
                    params: { employeeCode: data.employeeId },
                  }"
                  class="td_green"
                >
                  <ShowSvg name="detail" />
                  檢視
                </router-link>
                <router-link
                  v-if="
                    routeLimitWorkflowItem?.isUpdate &&
                    showStatus(data?.status, data?.isComfirm, data?.isApprove)
                      ?.statusText === '簽核中' &&
                    waitWorkflowItem?.find(
                      (item) => item === data.workflowItemId
                    )
                  "
                  :to="{
                    name: 'EmployeeWorkflowItemEdit',
                    params: {
                      applyId: data.employeeApplyId,
                      itemId: data.workflowItemId,
                    },
                  }"
                  class="td_brown"
                >
                  <ShowSvg name="edit" />
                  簽核
                </router-link>
                <router-link
                  v-if="
                    (data.status && routeLimit.isUpdate) ||
                    showStatus(data?.status, data?.isComfirm, data?.isApprove)
                      ?.statusText === '駁回'
                  "
                  :to="{
                    name: 'EmployeeEdit',
                    params: { employeeCode: data.employeeId },
                  }"
                  class="td_brown"
                >
                  <ShowSvg name="edit" />
                  編輯
                </router-link>
                <router-link
                  v-if="data.status && routeLimit.isUpdate"
                  :to="{
                    name: 'EmployeeLeaveList',
                    params: { employeeCode: data.employeeId },
                  }"
                  class="td_blue"
                >
                  <ShowSvg name="vacation" />
                  給假
                </router-link>
                <a
                  v-if="data.status && routeLimit.isDelete"
                  href="javascript:;"
                  class="td_red"
                  :data-value="data.employeeId"
                  @click="deleteDataCheck($event, true)"
                >
                  <ShowSvg name="remove" />
                  停用
                </a>
                <a
                  v-if="
                    routeLimit.isDelete &&
                    showStatus(data?.status, data?.isComfirm, data?.isApprove)
                      ?.statusText === '停用'
                  "
                  href="javascript:;"
                  class="td_brown"
                  :data-value="data.employeeId"
                  @click="deleteDataCheck($event, false)"
                >
                  <ShowSvg name="apply" />
                  啟用
                </a>
                <router-link
                  v-if="data.status && routeLimit.isUpdate"
                  :to="{
                    name: 'EmployeeLeaveApply',
                    params: {
                      companyId: data.companyId,
                      employeeId: data.employeeId,
                      gender: data.gender === 'M' ? 0 : 1,
                    },
                  }"
                  class="td_purple"
                >
                  <ShowSvg name="file" />
                  補假單
                </router-link>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-if="store.resultEmployee.infos == 0" class="noDataText"></div>
    <DepartmentSelect
      :companyId="companyNameSelect"
      @departmentTree="getDepartmentTreeData"
    />
    <Pagination
      v-if="store.resultEmployee.totalCount > 0"
      :currentPage="store.employeeParam.currentPage"
      :pageSize="store.employeeParam.pageSize"
      :totalCount="store.resultEmployee.totalCount"
      @pageChange="pageChange"
      @pageSizeChange="pageSizeChange"
    />
  </div>
</template>

<script>
import { ref, onMounted, computed, onUnmounted } from "vue";
import UserInformation from "@/components/UserInformation.vue";
import ShowSvg from "@/components/ShowSvg.vue";
import Pagination from "@/components/Pagination.vue";
import { useStoreEmployee } from "@/store/employee";
import { useStoreDropdowns } from "@/store/dropdowns";
import { useStoreWorkflowItem } from "@/store/workflowItem";
import LightBox from "@/components/LightBox.vue";
import SortBtn from "@/components/SortBtn.vue";
import { routeInfo, getFile, resetEvent } from "@/assets/js/common";
import DepartmentSelect from "@/components/GetDepartmentData.vue";
import { useRouter, onBeforeRouteLeave } from "vue-router";

export default {
  props: {
    title: String,
  },
  components: {
    UserInformation,
    ShowSvg,
    Pagination,
    LightBox,
    DepartmentSelect,
    SortBtn,
  },
  setup() {
    const store = useStoreEmployee();
    const storeDropdowns = useStoreDropdowns();
    const storeWorkflowItem = useStoreWorkflowItem();
    const dropdownCompanyList = ref([]);
    const dropdownDepartmentList = ref([]);
    const remindLightBoxSwitch = ref(false);
    const routerLink = ref({ switch: false, permission: false });
    const deleteShowMessage = ref(true);
    let searchText = ref("");
    let companyNameSelect = ref(null);
    let lightBoxSwitch = ref(false);
    let routeLimit = computed(() =>
      routeInfo.value.find((item) => item.menuName === "EmployeeList")
    );
    let routeLimitWorkflowItem = computed(() =>
      routeInfo.value.find((item) => item.menuName === "WorkflowItemList")
    );

    const router = useRouter();
    const waitWorkflowItem = ref([]);

    /* ======== 搜尋相關 ========= */

    const companyNameChange = async () => {
      document.querySelector("body").classList.add("loading");
      dropdownDepartmentList.value = [];
      store.selectValue = [null];
      // store.employeeParam.keyword = ""
      store.employeeParam.currentPage = 1;
      store.employeeParam.companyId = companyNameSelect.value;
      store.employeeParam.departmentId = null;
      // searchText.value = ""
      await store.actionGetEmployeeAsync();
      amount_list.value = [];
      countFreeAmount(free_amount.value, amount_list.value);
      document.querySelector("body").classList.remove("loading");
    };

    const changeKeyword = async () => {
      document.querySelector("body").classList.add("loading");
      store.employeeParam.currentPage = 1;
      store.employeeParam.keyword = searchText.value;
      await store.actionGetEmployeeAsync();
      amount_list.value = [];
      countFreeAmount(free_amount.value, amount_list.value);
      document.querySelector("body").classList.remove("loading");
    };

    /* ======== 分頁相關 ========= */

    const pageChange = async (goToPage) => {
      document.querySelector("body").classList.add("loading");
      store.employeeParam.currentPage = goToPage;
      await store.actionGetEmployeeAsync();
      amount_list.value = [];
      countFreeAmount(free_amount.value, amount_list.value);
      document.querySelector("body").classList.remove("loading");
    };

    const pageSizeChange = async (pageSize) => {
      document.querySelector("body").classList.add("loading");
      store.employeeParam.pageSize = pageSize;
      store.employeeParam.currentPage = 1;
      await store.actionGetEmployeeAsync();
      amount_list.value = [];
      countFreeAmount(free_amount.value, amount_list.value);
      document.querySelector("body").classList.remove("loading");
    };

    /* ======== 刪除資料相關 ========= */

    const deleteDataCheck = (target, situation) => {
      deleteShowMessage.value = situation;
      lightBoxSwitch.value = true;
      store.deleteEmployeeId = parseInt(
        target.target.getAttribute("data-value")
      );
    };

    const deleteData = async () => {
      document.querySelector("body").classList.add("loading");
      await store.actionDeleteEmployeeAsync();
      lightBoxSwitch.value = false;
      if (store.resultErrorMessage !== "") remindLightBoxSwitch.value = true;
      else await store.actionGetEmployeeAsync();
      amount_list.value = [];
      countFreeAmount(free_amount.value, amount_list.value);
      document.querySelector("body").classList.remove("loading");
    };

    // 動態 c${ 1 ~ 4 } class 加入
    const free_amount = ref();
    const amount_list = ref([]);
    function countFreeAmount(refBind, list) {
      refBind?.map((item) => list.push(item.children.length));
    }

    onBeforeRouteLeave(async(to)=>{
      // 該事件在跳轉時執行
      const whitelist = [
        "EmployeeList",
        "EmployeeAdd",
        "EmployeeView",
        "EmployeeEdit",
        "EmployeeLeaveList",
        "EmployeeLeaveAdd",
        "EmployeeLeaveEdit",
        "EmployeeWorkflowItemView",
        "EmployeeWorkflowItemEdit",
      ];
      // 設置白名單，訪問以下的名稱就可以保留搜尋條件
      if (
        whitelist.indexOf(
          to.name
        ) === -1
      ) {
        // 如果不在白名單，就直接reset
        await resetEvent("employee");
      }
    });

    // onMounted
    onMounted(async () => {
      document.querySelector("body").classList.add("loading");
      store.employeeParam.isPage = true;
      store.employeeParam.employeeId = null;
      searchText.value = store.employeeParam.keyword;
      companyNameSelect.value = store.employeeParam.companyId;
      storeWorkflowItem.getWorkflowItemWaitParams.workflowType = "10";
      // await storeWorkflowItem.getWorkflowItemWait();

      await Promise.all([
        storeWorkflowItem.getWorkflowItemWait(),
        store.actionGetEmployeeAsync(),
        storeDropdowns.actionGetDropdownCompanyAsync(),
      ]);

      // await store.actionGetEmployeeAsync();
      // await storeDropdowns.actionGetDropdownCompanyAsync();
      if (storeDropdowns.resultDropdownCompany?.infos?.length === 0) {
        store.resultErrorMessage = "查無公司資料，請先新增";
        remindLightBoxSwitch.value = true;
        routerLink.value.switch = true;
        routerLink.value.permission = routeInfo.value.find(
          (item) => item.menuName === "CompanyList"
        )?.isCreate;
      }
      countFreeAmount(free_amount.value, amount_list.value);
      storeWorkflowItem.resultWorkflowItemWait.infos.forEach((item) =>
        waitWorkflowItem.value.push(item.workflowItemId)
      );
      document.querySelector("body").classList.remove("loading");
    });

    const getDepartmentTreeData = (data) => {
      dropdownDepartmentList.value = data;
      let i = data.length;
      while (i--) i === 0 ? null : store.selectValue.push(null);
    };

    const departmentEvent = async (selectId) => {
      document.querySelector("body").classList.add("loading");
      let nullSwitch;
      for (let i in store.selectValue) {
        if (nullSwitch) store.selectValue[i] = null;
        if (parseInt(store.selectValue[i]) === selectId) nullSwitch = true;
        if (store.selectValue[i] === null) {
          if (parseInt(i) === 0) store.employeeParam.departmentId = null;
          nullSwitch = true;
        } else {
          store.employeeParam.departmentId = parseInt(store.selectValue[i]);
        }
      }
      await store.actionGetEmployeeAsync();
      amount_list.value = [];
      countFreeAmount(free_amount.value, amount_list.value);
      document.querySelector("body").classList.remove("loading");
    };

    const exportEvent = async () => {
      document.querySelector("body").classList.add("loading");
      for (let i in store.exportEmployeeParam) {
        store.exportEmployeeParam[i] = store.employeeParam[i];
      }
      await store.actionExportEmployeeAsync();
      const url = getFile(
        "data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64," +
          store.resultExportEmployee.info
      );
      let link = document.createElement("a");
      link.style.display = "none";
      link.href = url;
      link.setAttribute("download", "匯出職員資料.xlsx");
      document.body.appendChild(link);
      link.click();
      document.querySelector("body").classList.remove("loading");
    };

    const showStatus = (status, isComfirm, isApprove) => {
      if (status && isComfirm && isApprove) {
        const res = {
          statusText: "正常",
          className: "c_green",
        };
        return res;
      } else if (
        status === false &&
        isComfirm === false &&
        isApprove === null
      ) {
        const res = {
          statusText: "簽核中",
          className: "c_out",
        };
        return res;
      } else if (status === false && isComfirm && isApprove === false) {
        const res = {
          statusText: "駁回",
          className: "c_out",
        };
        return res;
      } else if (status === false && isComfirm && isApprove) {
        const res = {
          statusText: "停用",
          className: "c_out",
        };
        return res;
      }
    };

    const sortEvent = async (sortName) => {
      document.querySelector("body").classList.add("loading");
      if (store.employeeParam.orderBy === sortName) {
        if (store.employeeParam.isDesc) {
          store.employeeParam.isDesc = false;
          store.employeeParam.orderBy = "";
        } else {
          store.employeeParam.isDesc = true;
        }
      } else {
        store.employeeParam.orderBy = sortName;
        store.employeeParam.isDesc = false;
      }
      await store.actionGetEmployeeAsync();
      amount_list.value = [];
      countFreeAmount(free_amount.value, amount_list.value);
      document.querySelector("body").classList.remove("loading");
    };

    return {
      store,
      storeDropdowns,
      dropdownCompanyList,
      dropdownDepartmentList,
      searchText,
      companyNameSelect,
      lightBoxSwitch,
      routeLimit,
      free_amount,
      amount_list,
      remindLightBoxSwitch,
      routerLink,
      deleteShowMessage,
      routeLimitWorkflowItem,
      companyNameChange,
      changeKeyword,
      pageChange,
      pageSizeChange,
      deleteData,
      deleteDataCheck,
      getDepartmentTreeData,
      departmentEvent,
      exportEvent,
      showStatus,
      waitWorkflowItem,
      SortBtn,
      sortEvent,
    };
  },
};
</script>
