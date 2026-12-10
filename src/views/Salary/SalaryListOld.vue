<script setup>
import ShowSvg from "@/components/ShowSvg.vue";
import UserInformation from "@/components/UserInformation.vue";
import { ref, computed, onMounted, onUnmounted } from "vue";
import { routeInfo, dateFactory } from "@/assets/js/common";
import LightBox from "@/components/LightBox.vue";
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/src/VueDatePicker/style/main.scss";
import DepartmentSelect from "@/components/GetDepartmentData.vue";
import { useStoreEmployeeSalary } from "@/store/employeeSalary";
import { useStoreDropdowns } from "@/store/dropdowns";
import { useStoreEmployee } from "@/store/employee";
import { useRouter } from "vue-router";

defineProps({ title: String });

const routerLink = ref({ switch: false, permission: false });
const store = useStoreEmployeeSalary();
const storeDropdowns = useStoreDropdowns();
const storeEmployee = useStoreEmployee();
const companySelectData = ref([]);
const departmentSelectData = ref([]);
const employeeSelectData = ref([]);
const permissionData = ref([]);
const departmentValue = ref(null);
const employeeValue = ref(0);
const permissionValue = ref(null);
const companyValue = ref(0);
const departmentNameSelect = ref([null]);
const pickDate = ref("");
const remindLightBoxSwitch = ref(false);
const router = useRouter();
const sumData = ref([]);
let erpUserInfo = null;

const routeLimit = computed(() =>
  routeInfo.value.find((item) => item.menuName === "SalaryList")
);

onUnmounted(() => {
  // 該事件在跳轉時執行
  const whitelist = ["SalaryList", "SalarySetting", "SalaryAdjustList"];
  // 設置白名單，訪問以下的名稱就可以保留搜尋條件
  if (
    whitelist.indexOf(router.options.history.state.current.split("/")[1]) !== -1
  ) {
    // 判斷即將跳轉過去的路由名稱是否有在白名單內
    sessionStorage.setItem(
      "storeData",
      JSON.stringify(store.getEmployeeSalaryListParam)
    );
    sessionStorage.setItem(
      "departmentData",
      JSON.stringify(departmentNameSelect.value)
    );
    // 設置sessionStorage(網頁關掉之後就會自己消失的localStorage)
  } else {
    sessionStorage.removeItem("storeData");
    sessionStorage.removeItem("departmentData");
    // 跳轉到非白名單的頁面，移除儲存的搜尋條件
  }
  sessionStorage.removeItem("isReload");
  // 只要畫面一跳轉"isReload"就會被拿掉，重新整理不會觸發這件事
});

onMounted(async () => {
  store.$reset();
  storeDropdowns.$reset();
  storeEmployee.$reset();
  erpUserInfo = JSON.parse(localStorage.getItem("erpUserInfo"));
  storeEmployee.employeeParam.isPage = false;
  await storeDropdowns.actionGetDropdownCompanyAsync();
  if (storeDropdowns.resultDropdownCompany?.infos?.length === 0) {
    routerLink.value.switch = true;
    routerLink.value.permission = routeInfo.value.find(
      (item) => item.menuName === "CompanyList"
    )?.isCreate;
    remindLightBoxSwitch.value = true;
    store.resultErrorMessage = "查無公司資料，請先新增";
    return;
  }
  await storeDropdowns.actionGetDropdownPermissionAsync();
  if (storeDropdowns.resultDropdownPermission.infos.length === 0) {
    routerLink.value.switch = true;
    routerLink.value.permission = routeInfo.value.find(
      (item) => item.menuName === "Permission"
    )?.isCreate;
    remindLightBoxSwitch.value = true;
    store.resultErrorMessage = "查無權限資料，請先新增";
    return;
  }
  permissionData.value = storeDropdowns.resultDropdownPermission.infos;
  companySelectData.value = storeDropdowns.resultDropdownCompany.infos;
  companyValue.value = erpUserInfo.companyId;
  storeEmployee.employeeParam.companyId = erpUserInfo.companyId;
  await storeEmployee.actionGetEmployeeAsync();
  employeeSelectData.value = storeEmployee.resultEmployee.infos;
  pickDate.value = {
    year: new Date().getFullYear(),
    month: new Date().getMonth(),
  };
  employeeValue.value = storeEmployee.resultEmployee.infos.find(
    (item) => item.employeeName === erpUserInfo.employeeName
  ).employeeId;

  const storeData = JSON.parse(sessionStorage.getItem("storeData"));
  const departmentData = sessionStorage.getItem("departmentData");

  if (!sessionStorage.getItem("isReload") && departmentData)
    departmentNameSelect.value = JSON.parse(departmentData);
  if (!sessionStorage.getItem("isReload") && storeData) {
    // 沒有"isReload" & storeData有東西的情況下才會執行
    sessionStorage.setItem("isReload", "set");
    // 設置"isReload"，用來判斷是否重新整理過
    store.getEmployeeSalaryListParam = storeData;
    permissionValue.value = storeData.permissionId;
    companyValue.value = storeData.companyId;
    storeEmployee.employeeParam.companyId = companyValue.value;
    await storeEmployee.actionGetEmployeeAsync();
    employeeSelectData.value = storeEmployee.resultEmployee.infos;
    employeeValue.value = storeData.employeeId;
    pickDate.value.year = parseInt(storeData.salaryYear);
    pickDate.value.month = parseInt(storeData.salaryMonth) - 1;
  }
  await search();
});

const getDepartmentTreeData = (data) => {
  departmentSelectData.value = data;
  let i = data.length;
  while (i--) i === 0 ? null : departmentNameSelect.value.push(null);
};

const departmentEvent = async (selectId) => {
  let nullSwitch;
  for (let i in departmentNameSelect.value) {
    if (nullSwitch) departmentNameSelect.value[i] = null;
    if (parseInt(departmentNameSelect.value[i]) === selectId) nullSwitch = true;
    if (departmentNameSelect.value[i] === null) {
      if (parseInt(i) === 0) {
        departmentValue.value = null;
        storeEmployee.employeeParam.departmentId = null;
      }
      nullSwitch = true;
    } else {
      departmentValue.value = parseInt(departmentNameSelect.value[i]);
      storeEmployee.employeeParam.departmentId = parseInt(
        departmentNameSelect.value[i]
      );
    }
  }
  await storeEmployee.actionGetEmployeeAsync();
  employeeSelectData.value = storeEmployee.resultEmployee.infos;
  if (employeeSelectData.value.length > 0) {
    employeeValue.value = employeeSelectData.value[0].employeeId;
    await search();
  }
};

const formatMonth = (date) => `${date.year}/${date.month + 1}`;

const search = async () => {
  store.getEmployeeSalaryListParam.companyId = companyValue.value;
  store.getEmployeeSalaryListParam.employeeId = employeeValue.value;
  store.getEmployeeSalaryListParam.departmentId = departmentValue.value;
  store.getEmployeeSalaryListParam.departmentId = permissionValue.value;
  store.getEmployeeSalaryListParam.salaryYear = pickDate.value.year;
  store.getEmployeeSalaryListParam.salaryMonth = pickDate.value.month + 1;
  await store.actionGetEmployeeSalaryListAsync();
  if (store.resultErrorMessage !== "") {
    remindLightBoxSwitch.value = true;
  } else {
    sumData.value = [];
    sumData.value.push(
      store.resultEmployeeSalaryList.infos.find(
        (item) => item.companyId === null
      )
    );
  }
};

const companyNameChange = async () => {
  departmentSelectData.value = [];
  departmentNameSelect.value = [null];
  storeEmployee.employeeParam.companyId = companyValue.value;
  storeEmployee.employeeParam.departmentId = null;
  await storeEmployee.actionGetEmployeeAsync();
  employeeSelectData.value = storeEmployee.resultEmployee.infos;
  if (employeeSelectData.value.length > 0) {
    employeeValue.value = employeeSelectData.value[0].employeeId;
    departmentValue.value = null;
    await search();
  }
};
</script>

<template>
  <div class="content_box">
    <UserInformation />
    <DepartmentSelect
      :companyId="companyValue"
      @departmentTree="getDepartmentTreeData"
    />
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

    <p class="out_title">{{ title }}</p>

    <div class="tool_box many_box">
      <div class="search_box">
        <div class="text_box has_icon date">
          <label class="text_main">
            <Datepicker
              class="date_picker_fit"
              :class="{ haveVal: pickDate }"
              week-start="0"
              locale="zh-TW"
              hideOffsetDates
              autoApply
              showNowButton
              nowButtonLabel="TODAY"
              :clearable="true"
              :enableTimePicker="false"
              :format="formatMonth"
              v-model="pickDate"
              month-picker
              @update:model-value="search"
            >
              <template #input-icon>
                <ShowSvg name="date" />
              </template>
            </Datepicker>
            <b class="title" :class="{ focus: pickDate }">查詢時間</b>
          </label>
        </div>

        <div class="select_box mobile_50">
          <label class="select_main">
            <select required v-model="companyValue" @change="companyNameChange">
              <template v-for="(item, id) in companySelectData" :key="id">
                <option :value="item.value">{{ item.text }}</option>
              </template>
            </select>
            <b class="title">所屬公司</b>
            <ShowSvg name="arrow_b"></ShowSvg>
          </label>
        </div>

        <template v-for="(select, id) in departmentSelectData" :key="id">
          <div
            class="select_box mobile_50"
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

        <div
          class="select_box mobile_50"
          v-show="employeeSelectData.length > 0"
        >
          <label class="select_main">
            <select required @change="search" v-model="employeeValue">
              <!-- <option value="" disabled>員工姓名</option> -->
              <!-- <option :value="null">無</option> -->
              <template v-for="(item, id) in employeeSelectData" :key="id">
                <option :value="item.employeeId">
                  {{ item.employeeName }}
                </option>
              </template>
            </select>
            <b class="title">員工姓名</b>
            <ShowSvg name="arrow_b"></ShowSvg>
          </label>
        </div>

        <div class="select_box m_rwd_0 mobile_50">
          <label class="select_main">
            <select required v-model="permissionValue" @change="search">
              <option :value="null">全部</option>
              <template v-for="(item, id) in permissionData" :key="id">
                <option :value="item.value">{{ item.text }}</option>
              </template>
            </select>
            <b class="title">權限群組</b>
            <ShowSvg name="arrow_b"></ShowSvg>
          </label>
        </div>
      </div>      
      <div v-if="routeLimit.isExport" class="btn_box listUse has_input">
        <div class="select_box">
          <label class="select_main">
            <select required>
              <option value="">匯出 查詢資料</option>
              <option value="">匯出 申報媒體檔 - 所得稅</option>
              <option value="">匯出 申報媒體檔 - 補充保險費</option>
              <option value="">匯出 年度所得稅扣繳申報彙總表</option>
            </select>
            <b class="title">批次匯出</b>
            <ShowSvg name="arrow_b"></ShowSvg>
          </label>
        </div>
        <a href="javascript:;" class="btn green">
          <img src="@/assets/img/icon/export.svg" />
          匯出
        </a>
      </div>
    </div>
    <div
      class="table_box scroll"
      :class="{
        noDataTable: store.resultEmployeeSalaryList?.infos?.length < 2,
      }"
    >
      <table>
        <thead>
          <tr>
            <th>
              <span>公司名稱</span>
            </th>
            <th class="tc">
              <span>薪資月份</span>
            </th>
            <th class="tc">
              <span>到職日期</span>
            </th>
            <th>
              <span>職稱</span>
            </th>
            <th>
              <span>姓名</span>
            </th>
            <th class="min_w_100 tr">
              <span>本薪</span>
            </th>
            <th class="tr">
              <span>伙食津貼</span>
            </th>
            <th class="tr">
              <span>職務加給</span>
            </th>
            <th class="tr">
              <span>全勤獎金</span>
            </th>
            <th class="tr">
              <span>績效獎金</span>
            </th>
            <th class="tr">
              <span>證照津貼</span>
            </th>
            <th class="tr">
              <span>出差津貼</span>
            </th>
            <th class="tr">
              <span>輪班津貼</span>
            </th>
            <th class="tr">
              <span>三節禮金</span>
            </th>
            <th class="tr">
              <span>生日禮金</span>
            </th>
            <th class="tr">
              <span>加班費</span>
            </th>
            <th class="tr">
              <span>資遣費</span>
            </th>
            <th class="tr">
              <span>勞保費</span>
            </th>
            <th class="tr">
              <span>健保費</span>
            </th>
            <th class="tr">
              <span>自提勞退</span>
            </th>
            <th class="tr">
              <span>事假</span>
            </th>
            <th class="tr">
              <span>家庭照護假</span>
            </th>
            <th class="tr">
              <span>病假</span>
            </th>
            <th class="tr">
              <span>生理假</span>
            </th>
            <th class="tr">
              <span>遲到</span>
            </th>
            <th class="tr">
              <span>代扣物品</span>
            </th>
            <th class="tr">
              <span>代扣稅款</span>
            </th>
            <th class="tr">
              <span>其他扣項</span>
            </th>
            <th class="min_w_200">
              <span>備註</span>
            </th>
            <th class="tr">
              <span>實發薪資</span>
            </th>
            <th>
              <span>mail</span>
            </th>
            <th class="from_tools min_w_120">
              <span>操作</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <template
            v-for="(data, id) in store.resultEmployeeSalaryList.infos"
            :key="id"
          >
            <tr v-if="data.companyId !== null">
              <td data-name="公司名稱">{{ data.companyName }}</td>
              <td data-name="薪資月份" class="tc">
                {{ data.salaryMonth }}
              </td>
              <!-- <td data-name="入帳日期" class="tc">{{ data.f }}</td> -->
              <td data-name="到職日期" class="tc">
                {{
                  data.startDate
                    ? dateFactory.dateFormatWithZero(new Date(data.startDate))
                    : data.startDate
                }}
              </td>
              <td data-name="職稱">{{ data.jobTitle }}</td>
              <td data-name="姓名">{{ data.employeeName }}</td>
              <td data-name="本薪" class="tr">
                {{ data.salary }}
              </td>
              <td data-name="伙食津貼" class="c_main tr">
                {{ data.mealAllowance }}
              </td>
              <td data-name="職務加給" class="c_main tr">
                {{ data.jobAllowance }}
              </td>
              <td data-name="全勤獎金" class="c_main tr">
                {{ data.participationBonus }}
              </td>
              <td data-name="績效獎金" class="c_main tr">
                {{ data.performanceBonus }}
              </td>
              <td data-name="證照津貼" class="c_main tr">
                {{ data.certificateAllowance }}
              </td>
              <td data-name="出差津貼" class="c_main tr">
                {{ data.businessAllowance }}
              </td>
              <td data-name="輪班津貼" class="c_main tr">
                {{ data.shiftAllowance }}
              </td>
              <td data-name="三節禮金" class="c_main tr">
                {{ data.holidayBonus }}
              </td>
              <td data-name="生日禮金" class="c_main tr">
                {{ data.birthdayBonus }}
              </td>
              <td data-name="加班費" class="c_main tr">
                {{ data.workOverTimeAmount }}
              </td>
              <td data-name="資遣費" class="c_main tr">
                {{ data.severancePay }}
              </td>
              <td data-name="勞保費" class="c_red tr">
                {{ data.laborInsuranceBurden }}
              </td>
              <td data-name="健保費" class="c_red tr">
                {{ data.healthInsuranceBurden }}
              </td>
              <td data-name="自提勞退" class="c_red tr">
                {{ data.laborPension }}
              </td>
              <td data-name="事假" class="c_red tr">
                {{ data.personalLeaveAmount }}
              </td>
              <td data-name="家庭照護假" class="c_red tr">
                {{ data.familyCareLeaveAmount }}
              </td>
              <td data-name="病假" class="c_red tr">
                {{ data.sickLeaveAmount }}
              </td>
              <td data-name="生理假" class="c_red tr">
                {{ data.menstrualLeaveAmount }}
              </td>
              <td data-name="遲到" class="c_red tr">
                {{ data.lateAmount }}
              </td>
              <td data-name="代扣物品" class="c_red tr">
                {{ data.withholdingItem }}
              </td>
              <td data-name="代扣稅款" class="c_red tr">
                {{ data.withholdingTax }}
              </td>
              <td data-name="其他扣項" class="c_red tr">
                {{ data.withholding }}
              </td>
              <td data-name="備註">
                {{ data.remark }}
              </td>
              <td data-name="實發薪資" class="tr">
                {{ data.actualSalary }}
              </td>
              <td data-name="mail">
                {{ data.employeeMail }}
              </td>
              <td class="from_tools c1">
                <div class="from_tools_box">
                  <Router-link
                    :to="{
                      name: 'SalaryAdjustList',
                      params: {
                        companyId: companyValue,
                        employeeId: employeeValue,
                      },
                    }"
                    class="td_red"
                  >
                    <ShowSvg name="calendar"></ShowSvg>
                    紀錄
                  </Router-link>
                </div>
              </td>
            </tr>
          </template>
        </tbody>
        <tfoot v-if="store.resultEmployeeSalaryList?.infos?.length > 1">
          <tr v-for="(data, id) in sumData" :key="id">
            <td class="none_title tc">合計</td>
            <td class="mob_none"></td>
            <td class="mob_none"></td>
            <td class="mob_none"></td>
            <td class="mob_none"></td>
            <td data-name="本薪" class="tr">{{ data.salary }}</td>
            <td data-name="伙食津貼" class="tr c_main">
              {{ data.mealAllowance }}
            </td>
            <td data-name="職務加給" class="tr c_main">
              {{ data.jobAllowance }}
            </td>
            <td data-name="全勤獎金" class="tr c_main">
              {{ data.participationBonus }}
            </td>
            <td class="mob_none"></td>
            <td class="mob_none"></td>
            <td class="mob_none"></td>
            <td class="mob_none"></td>
            <td class="mob_none"></td>
            <td class="mob_none"></td>
            <td class="mob_none"></td>
            <td class="mob_none"></td>
            <td class="mob_none"></td>
            <td class="mob_none"></td>
            <td class="mob_none"></td>
            <td class="mob_none"></td>
            <td class="mob_none"></td>
            <td class="mob_none"></td>
            <td class="mob_none"></td>
            <td class="mob_none"></td>
            <td class="mob_none"></td>
            <td class="mob_none"></td>
            <td class="mob_none"></td>
            <td class="mob_none"></td>
            <td
              data-name="實發薪資"
              class="tr"
              :class="{
                c_red: data.actualSalary < 0,
                c_main: data.actualSalary > 0,
              }"
            >
              {{ data.actualSalary }}
            </td>
            <td class="mob_none"></td>
            <td class="mob_none"></td>
          </tr>
        </tfoot>
      </table>
    </div>
    <div
      v-if="store.resultEmployeeSalaryList?.infos?.length < 2"
      class="noDataText"
    ></div>
  </div>
</template>
