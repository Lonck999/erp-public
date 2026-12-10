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
    <div class="tool_box">
      <div class="search_box">
        <template v-if="!editIng">
          <div class="select_box">
            <label class="select_main">
              <select
                required
                v-model="companyValue"
                @change="companyNameChange"
              >
                <template v-for="(item, id) in companySelectData" :key="id">
                  <option :value="item.value">{{ item.text }}</option>
                </template>
              </select>
              <b class="title">所屬公司</b>
              <UseSvg name="arrow_b"></UseSvg>
            </label>
          </div>
          <template v-for="(select, id) in departmentSelectData" :key="id">
            <div
              class="select_box"
              :class="{ m_rwd_0: id + 1 === departmentSelectData.length }"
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
                <UseSvg name="arrow_b" />
              </label>
            </div>
          </template>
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
                  <UseSvg name="date" />
                </template>
              </Datepicker>
              <b class="title" :class="{ focus: pickDate }">薪資月份</b>
            </label>
          </div>
        </template>
        <template v-else>
          <div class="select_box">
            <label class="select_main">
              <select required>
                <option value="" disabled>應發項目</option>
                <option value="">全部</option>
              </select>
              <b class="title">應發項目</b>
              <UseSvg name="arrow_b"></UseSvg>
            </label>
          </div>
          <div class="select_box">
            <label class="select_main">
              <select required>
                <option value="" disabled>應扣項目</option>
                <option value="">全部</option>
              </select>
              <b class="title">應扣項目</b>
              <UseSvg name="arrow_b"></UseSvg>
            </label>
          </div>
        </template>
        <div class="select_box" v-show="employeeSelectData.length > 0">
          <label class="select_main">
            <select required @change="search" v-model="employeeValue">
              <!-- <option value="" disabled>員工姓名</option> -->
              <option :value="null">全部</option>
              <template v-for="(item, id) in employeeSelectData" :key="id">
                <option :value="item.employeeId">
                  {{ item.employeeName }}
                </option>
              </template>
            </select>
            <b class="title">員工姓名</b>
            <UseSvg name="arrow_b"></UseSvg>
          </label>
        </div>
      </div>
      <div class="btn_box listUse" v-if="!changeIng">
        <a
          href="javascript:;"
          class="btn yellow img_w16"
          @click="createPayroll"
        >
          <UseSvg name="edit"></UseSvg>
          (開發測試用功能) 新增薪資條
        </a>
        <div
          href="javascript:;"
          class="btn yellow img_w16 select_btn"
          @click="changeEvent('selectBtn')"
          :class="{
            focus: selectBtnFocus,
            disabled: !check.find((e) => e === true),
          }"
        >
          批次作業
          <UseSvg name="arrow_b"></UseSvg>
          <ul :style="{ height: selectBtnFocus ? '120px' : '0px' }">
            <li>
              <a href="javascript:;" @click="changeEvent('view')"> 批次查看 </a>
            </li>
            <li>
              <a href="javascript:;" @click="changeEvent('edit')"> 批次修改 </a>
            </li>
            <li>
              <a href="javascript:;" @click="sendEvent()"> 批次發送 </a>
            </li>
          </ul>
        </div>
        <a
          href="javascript:;"
          class="btn yellow img_w16"
          :class="check.find((e) => e === true) ? null : 'disabled'"
        >
          <UseSvg name="contract"></UseSvg>
          離職作業(暫無功能)
        </a>
        <a
          href="javascript:;"
          class="btn yellow img_w16"
          @click="recalculate()"
          v-if="canSave"
        >
          <img src="@/assets/img/icon/save.svg" />
          儲存
        </a>
        <a
          v-if="canReset"
          href="javascript:;"
          class="btn gray img_w16"
          @click="resetEvent()"
        >
          <img src="@/assets/img/icon/restore.svg" />
          重設
        </a>
        <!-- <a
          href="javascript:;"
          class="btn yellow img_w16"
          @click="changeEvent('view')"
          :class="check.find((e) => e === true) ? null : 'disabled'"
        >
          <UseSvg name="detail"></UseSvg>
          批次查看
        </a>
        <a
          href="javascript:;"
          class="btn yellow"
          @click="changeEvent('edit')"
          :class="check.find((e) => e === true) ? null : 'disabled'"
        >
          <UseSvg name="edit"></UseSvg>
          批次修改
        </a>
        <a
          href="javascript:;"
          class="btn yellow"
          @click="sendEvent()"
          :class="check.find((e) => e === true) ? null : 'disabled'"
        >
          <UseSvg name="send"></UseSvg>
          批次發送
        </a> -->
      </div>
      <div class="btn_box listUse" v-else>
        <a href="javascript:;" class="btn yellow img_w16" @click="closeEdit()">
          <UseSvg name="calculator"></UseSvg>
          試算
        </a>
      </div>
    </div>
    <p class="mb_1rem c_red">
      *測試時若無薪資條資料，先按新增薪資條，批次修改後儲存，重新整理後就會有一筆測試用的假資料
    </p>
    <div class="table_box scroll scroll_type">
      <table>
        <thead>
          <tr>
            <th class="min_w_100" v-if="!editIng">
              <div class="radio_box jcc">
                <div class="radio_main checkType">
                  <label class="inputC&R" v-if="!noneData">
                    <input type="checkbox" v-model="cAll" @click="checkAll" />
                    <b></b>
                  </label>
                  <span class="title">全選</span>
                </div>
              </div>
            </th>
            <th>
              <span>公司名稱</span>
            </th>
            <th class="tc">
              <span>薪資月份</span>
            </th>
            <!-- <th class="tc" v-if="!editIng">
              <span>入帳日期</span>
            </th> -->
            <th class="tc">
              <span>到職日期</span>
            </th>
            <th>
              <span>職稱</span>
            </th>
            <th>
              <span>姓名</span>
            </th>
            <th class="min_w_100 tr" v-if="!editIng">
              <span>本薪</span>
            </th>
            <th class="tr" v-if="!editIng">
              <span>伙食津貼</span>
            </th>
            <th class="tr" v-if="!editIng">
              <span>職務加給</span>
            </th>
            <th class="tr" v-if="!editIng">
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
            <th class="tr" v-if="!editIng">
              <span>加班費</span>
            </th>
            <th class="tr">
              <span>資遣費</span>
            </th>
            <th class="tr" v-if="!editIng">
              <span>勞保費</span>
            </th>
            <th class="tr" v-if="!editIng">
              <span>健保費</span>
            </th>
            <th class="tr" v-if="!editIng">
              <span>自提勞退</span>
            </th>
            <th class="tr" v-if="!editIng">
              <span>事假</span>
            </th>
            <th class="tr" v-if="!editIng">
              <span>家庭照護假</span>
            </th>
            <th class="tr" v-if="!editIng">
              <span>病假</span>
            </th>
            <th class="tr" v-if="!editIng">
              <span>生理假</span>
            </th>
            <th class="tr" v-if="!editIng">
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
            <th v-if="!editIng" class="tr">
              <span>實發薪資</span>
            </th>
            <th v-if="!editIng">
              <span>mail</span>
            </th>
            <!-- <th class="from_tools min_w_120" v-if="!editIng">
              <span>操作</span>
            </th> -->
          </tr>
        </thead>
        <tbody>
          <template v-if="!noneData">
            <template v-for="(data, id) in payrollData" :key="id">
              <tr v-if="(!editIng || check[id]) && data.companyId !== null">
                <td class="none_title" v-if="!editIng">
                  <div class="radio_box title jcc">
                    <div class="radio_main checkType">
                      <label>
                        <input type="checkbox" v-model="check[id]" />
                        <b></b>
                      </label>
                    </div>
                  </div>
                </td>
                <td data-name="公司名稱">{{ data.companyName }}</td>
                <td data-name="薪資月份" class="tc">
                  {{ data.salaryMonth }}
                </td>
                <!-- <td data-name="入帳日期" v-if="!editIng" class="tc">{{ data.f }}</td> -->
                <td data-name="到職日期" class="tc">
                  {{
                    data.startDate
                      ? new Date(data.startDate).toLocaleDateString()
                      : data.startDate
                  }}
                </td>
                <td data-name="職稱">{{ data.jobTitle }}</td>
                <td data-name="姓名">{{ data.employeeName }}</td>
                <td data-name="本薪" class="tr" v-if="!editIng">
                  {{ data.salary }}
                </td>
                <td data-name="伙食津貼" class="c_main tr" v-if="!editIng">
                  {{ data.mealAllowance }}
                </td>
                <td data-name="職務加給" class="c_main tr" v-if="!editIng">
                  {{ data.jobAllowance }}
                </td>
                <td data-name="全勤獎金" class="c_main tr" v-if="!editIng">
                  {{ data.participationBonus }}
                </td>
                <td data-name="績效獎金" class="c_main tr">
                  <template v-if="!editIng || check[id] === false">
                    {{ data.performanceBonus }}
                  </template>
                  <div class="text_box" v-else>
                    <label class="text_main">
                      <input
                        type="number"
                        v-model="data.performanceBonus"
                        class="tr"
                      />
                    </label>
                  </div>
                </td>
                <td data-name="證照津貼" class="c_main tr">
                  <template v-if="!editIng || check[id] === false">
                    {{ data.certificateAllowance }}
                  </template>
                  <div class="text_box" v-else>
                    <label class="text_main">
                      <input
                        type="number"
                        v-model="data.certificateAllowance"
                        class="tr"
                      />
                    </label>
                  </div>
                </td>
                <td data-name="出差津貼" class="c_main tr">
                  <template v-if="!editIng || check[id] === false">
                    {{ data.businessAllowance }}
                  </template>
                  <div class="text_box" v-else>
                    <label class="text_main">
                      <input
                        type="number"
                        v-model="data.businessAllowance"
                        class="tr"
                      />
                    </label>
                  </div>
                </td>
                <td data-name="輪班津貼" class="c_main tr">
                  <template v-if="!editIng || check[id] === false">
                    {{ data.shiftAllowance }}
                  </template>
                  <div class="text_box" v-else>
                    <label class="text_main">
                      <input
                        type="number"
                        v-model="data.shiftAllowance"
                        class="tr"
                      />
                    </label>
                  </div>
                </td>
                <td data-name="三節禮金" class="c_main tr">
                  <template v-if="!editIng || check[id] === false">
                    {{ data.holidayBonus }}
                  </template>
                  <div class="text_box" v-else>
                    <label class="text_main">
                      <input
                        type="number"
                        v-model="data.holidayBonus"
                        class="tr"
                      />
                    </label>
                  </div>
                </td>
                <td data-name="生日禮金" class="c_main tr">
                  <template v-if="!editIng || check[id] === false">
                    {{ data.birthdayBonus }}
                  </template>
                  <div class="text_box" v-else>
                    <label class="text_main">
                      <input
                        type="number"
                        v-model="data.birthdayBonus"
                        class="tr"
                      />
                    </label>
                  </div>
                </td>
                <td data-name="加班費" class="c_main tr" v-if="!editIng">
                  {{ data.workOverTimeAmount }}
                </td>
                <td data-name="資遣費" class="c_main tr">
                  <template v-if="!editIng || check[id] === false">
                    {{ data.severancePay }}
                  </template>
                  <div class="text_box" v-else>
                    <label class="text_main">
                      <input
                        type="number"
                        v-model="data.severancePay"
                        class="tr"
                      />
                    </label>
                  </div>
                </td>
                <td data-name="勞保費" class="c_red tr" v-if="!editIng">
                  {{ data.laborInsuranceBurden }}
                </td>
                <td data-name="健保費" class="c_red tr" v-if="!editIng">
                  {{ data.healthInsuranceBurden }}
                </td>
                <td data-name="自提勞退" class="c_red tr" v-if="!editIng">
                  {{ data.laborPension }}
                </td>
                <td data-name="事假" class="c_red tr" v-if="!editIng">
                  {{ data.personalLeaveAmount }}
                </td>
                <td data-name="家庭照護假" class="c_red tr" v-if="!editIng">
                  {{ data.familyCareLeaveAmount }}
                </td>
                <td data-name="病假" class="c_red tr" v-if="!editIng">
                  {{ data.sickLeaveAmount }}
                </td>
                <td data-name="生理假" class="c_red tr" v-if="!editIng">
                  {{ data.menstrualLeaveAmount }}
                </td>
                <td data-name="遲到" class="c_red tr" v-if="!editIng">
                  {{ data.lateAmount }}
                </td>
                <td data-name="代扣物品" class="c_red tr">
                  <template v-if="!editIng || check[id] === false">
                    {{ data.withholdingItem }}
                  </template>
                  <div class="text_box" v-else>
                    <label class="text_main">
                      <input
                        type="number"
                        v-model="data.withholdingItem"
                        class="tr"
                      />
                    </label>
                  </div>
                </td>
                <td data-name="代扣稅款" class="c_red tr">
                  <template v-if="!editIng || check[id] === false">
                    {{ data.withholdingTax }}
                  </template>
                  <div class="text_box" v-else>
                    <label class="text_main">
                      <input
                        type="number"
                        v-model="data.withholdingTax"
                        class="tr"
                      />
                    </label>
                  </div>
                </td>
                <td data-name="其他扣項" class="c_red tr">
                  <template v-if="!editIng || check[id] === false">
                    {{ data.withholding }}
                  </template>
                  <div class="text_box" v-else>
                    <label class="text_main">
                      <input
                        type="number"
                        v-model="data.withholding"
                        class="tr"
                      />
                    </label>
                  </div>
                </td>
                <td data-name="備註">
                  <template v-if="!editIng || check[id] === false">
                    {{ data.remark }}
                  </template>
                  <div class="text_box" v-else>
                    <label class="text_main">
                      <input type="text" v-model="data.remark" />
                    </label>
                  </div>
                </td>
                <td data-name="實發薪資" v-if="!editIng" class="tr">
                  {{ data.actualSalary }}
                </td>
                <td data-name="mail" v-if="!editIng">
                  {{ data.employeeMail }}
                </td>
                <!-- <td class="from_tools c1" v-if="!editIng">
                  <div class="from_tools_box">
                    <a
                      href="javascript:;"
                      class="td_green"
                      @click="sendEvent(data.employeeSalaryId)"
                    >
                      <UseSvg name="send"></UseSvg>
                      發送
                    </a>
                  </div>
                </td> -->
              </tr>
            </template>
          </template>
        </tbody>
      </table>
    </div>
    <div v-if="noneData" class="noDataText"></div>
    <!-- <Pagination :currentPage="store.employeeParam.currentPage" :pageSize="store.employeeParam.pageSize" :totalCount="store.resultEmployee.totalCount" @pageChange="pageChange" @pageSizeChange="pageSizeChange" /> -->
  </div>
</template>

<script>
import { ref, onMounted, watch, computed, onUnmounted } from "vue";
import { useRouter } from "vue-router";
import UserInformation from "@/components/UserInformation.vue";
import UseSvg from "@/components/ShowSvg.vue";
import Pagination from "@/components/Pagination.vue";
import { routeInfo } from "@/assets/js/common";
import LightBox from "@/components/LightBox.vue";
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/src/VueDatePicker/style/main.scss";
import DepartmentSelect from "@/components/GetDepartmentData.vue";
import { useStoreEmployeeSalary } from "@/store/employeeSalary";
import { useStoreDropdowns } from "@/store/dropdowns";
import { useStoreEmployee } from "@/store/employee";

export default {
  props: {
    title: String,
  },
  components: {
    UserInformation,
    UseSvg,
    Pagination,
    LightBox,
    DepartmentSelect,
    Datepicker,
  },
  setup() {
    const routeLimit = computed(() =>
      routeInfo.value.find((item) => item.menuName === "PayrollList")
    );

    const noneData = computed(
      () =>
        payrollData.value.length >= 1 && payrollData.value[0].companyId === null
    );

    const router = useRouter();
    const routerLink = ref({ switch: false, permission: false });
    const store = useStoreEmployeeSalary();
    const storeDropdowns = useStoreDropdowns();
    const storeEmployee = useStoreEmployee();
    const companySelectData = ref([]);
    const departmentSelectData = ref([]);
    const employeeSelectData = ref([]);
    const departmentValue = ref(null);
    const employeeValue = ref(0);
    const companyValue = ref(0);
    const departmentNameSelect = ref([null]);
    const pickDate = ref("");
    const remindLightBoxSwitch = ref(false);
    const payrollData = ref([]);
    const selectBtnFocus = ref(false);
    const canReset = ref(false);
    const canSave = ref(false);
    let changeIng = ref(false);
    let editIng = ref(false);
    let erpUserInfo = null;
    let isDev = false;

    onUnmounted(() => {
      // 該事件在跳轉時執行
      const whitelist = ["PayrollList", "PayrollView"];
      // 設置白名單，訪問以下的名稱就可以保留搜尋條件
      if (
        whitelist.indexOf(
          router.options.history.state.current.split("/")[1]
        ) !== -1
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
      document.querySelector("body").classList.add("loading");
      erpUserInfo = JSON.parse(localStorage.getItem("erpUserInfo"));
      store.$reset();
      storeDropdowns.$reset();
      storeEmployee.$reset();
      storeEmployee.employeeParam.isPage = false;
      await storeDropdowns.actionGetDropdownCompanyAsync();
      if (storeDropdowns.resultDropdownCompany?.infos?.length === 0) {
        document.querySelector("body").classList.remove("loading");
        routerLink.value.switch = true;
        routerLink.value.permission = routeInfo.value.find(
          (item) => item.menuName === "CompanyList"
        )?.isCreate;
        remindLightBoxSwitch.value = true;
        store.resultErrorMessage = "查無公司資料，請先新增";
        return;
      }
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
        companyValue.value = storeData.companyId;
        storeEmployee.employeeParam.companyId = companyValue.value;
        await storeEmployee.actionGetEmployeeAsync();
        employeeSelectData.value = storeEmployee.resultEmployee.infos;
        employeeValue.value = storeData.employeeId;
        pickDate.value.year = storeData.salaryYear;
        pickDate.value.month = storeData.salaryMonth - 1;
      }
      document.querySelector("body").classList.remove("loading");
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
        if (parseInt(departmentNameSelect.value[i]) === selectId)
          nullSwitch = true;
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
        employeeValue.value = null;
        await search();
      }
    };

    const formatMonth = (date) => `${date.year}/${date.month + 1}`;

    const search = async () => {
      document.querySelector("body").classList.add("loading");
      store.getEmployeeSalaryListParam.companyId = companyValue.value;
      store.getEmployeeSalaryListParam.employeeId = employeeValue.value;
      store.getEmployeeSalaryListParam.departmentId = departmentValue.value;
      store.getEmployeeSalaryListParam.salaryYear = pickDate.value.year;
      store.getEmployeeSalaryListParam.salaryMonth = pickDate.value.month + 1;
      await store.actionGetEmployeeSalaryListAsync();
      if (store.resultErrorMessage !== "") {
        remindLightBoxSwitch.value = true;
      } else {
        check.value = [];
        for (let i in store.resultEmployeeSalaryList.infos) {
          if (store.resultEmployeeSalaryList.infos[i].companyId !== null) {
            check.value.push(false);
          }
        }
        payrollData.value = store.resultEmployeeSalaryList.infos;
      }
      document.querySelector("body").classList.remove("loading");
    };

    const companyNameChange = async () => {
      document.querySelector("body").classList.add("loading");
      departmentSelectData.value = [];
      departmentNameSelect.value = [null];
      storeEmployee.employeeParam.companyId = companyValue.value;
      storeEmployee.employeeParam.departmentId = null;
      await storeEmployee.actionGetEmployeeAsync();
      employeeSelectData.value = storeEmployee.resultEmployee.infos;
      document.querySelector("body").classList.remove("loading");
      if (employeeSelectData.value.length > 0) {
        employeeValue.value = null;
        departmentValue.value = null;
        await search();
      }
    };

    const createPayroll = async () => {
      // 開發用的功能，原始資料庫裡本來沒有薪資條資料，這是用來強制新增的
      isDev = true;
      store.getEmployeeSalaryCalculateParam.employeeId = erpUserInfo.employeeId;
      store.getEmployeeSalaryCalculateParam.endDate =
        new Date().toLocaleDateString();
      await store.actionGetEmployeeSalaryCalculateAsync();
      for (let i in payrollData.value[0]) {
        if (i in store.resultEmployeeSalaryCalculateList.info) {
          payrollData.value[0][i] =
            store.resultEmployeeSalaryCalculateList.info[i];
        }
      }
      payrollData.value[0].workOverTimeAmount =
        store.resultEmployeeSalaryCalculateList.info.workOverTimeTotalAmount;
      payrollData.value[0].companyId = 3;
    };

    const changeEvent = (e) => {
      if (e === "view") {
        let params = "";
        payrollData.value.forEach((item, index) => {
          if (check.value[index] === true) {
            params += `${item.employeeSalaryId}&`;
          }
        });
        let res = params.split("&");
        res.pop();
        router.push({
          name: "PayrollView",
          params: { ids: res.join("&"), type: 0 },
        });
      } else if (e === "edit") {
        changeIng.value = true;
        editIng.value = true;
      } else if (e === "selectBtn") {
        selectBtnFocus.value = !selectBtnFocus.value;
      }
    };

    const closeEdit = async () => {
      let employeeList = [];
      payrollData.value.forEach((item, index) => {
        if (
          check.value[index] === true &&
          employeeList.indexOf(item.employeeId) < 0
        ) {
          employeeList.push(item.employeeId);
        }
      });
      store.getEmployeeSalaryCalculateParam.endDate =
        new Date().toLocaleDateString();
      store.postEmployeeSalaryParam.endTime = new Date().toLocaleDateString();
      store.postEmployeeSalaryParam.emplyoeeIds = employeeList;
      for (let i in employeeList) {
        store.getEmployeeSalaryCalculateParam.employeeId = employeeList[i];
        await store.actionGetEmployeeSalaryCalculateAsync();
      }

      // await store.actionPostEmployeeSalaryAsync();
      // if (store.resultErrorMessage !== "") {
      //   remindLightBoxSwitch.value = true;
      // } else {
      //   await search();
      // }
      canSave.value = true;
      canReset.value = true;
      changeIng.value = false;
      editIng.value = false;
    };

    const resetEvent = async () => {
      document.querySelector("body").classList.add("loading");
      await search();
      canReset.value = false;
      canSave.value = false;
      document.querySelector("body").classList.remove("loading");
    };

    // 全選相關
    let check = ref([]);
    let cAll = ref(false);

    watch(
      check,
      () => {
        cAll.value =
          check.value.find((e) => e === false) === null ? true : false;
      },
      { deep: true }
    );

    const checkAll = () => {
      check.value.forEach(
        (e, i) => (check.value[i] = cAll.value === false ? true : false)
      );
    };

    const sendEvent = async () => {
      let params = "";
      payrollData.value.forEach((item, index) => {
        if (check.value[index] === true) {
          params += `${item.employeeSalaryId}&`;
        }
      });
      let res = params.split("&");
      res.pop();
      router.push({
        name: "PayrollView",
        params: { ids: res.join("&"), type: 1 },
      });
    };

    const recalculate = async () => {
      document.querySelector("body").classList.add("loading");
      if (isDev) {
        // 開發用功能，直接強制新增一筆
        store.postEmployeeSalaryParam.endTime = "2023-03-31";
        store.postEmployeeSalaryParam.emplyoeeIds = [erpUserInfo.employeeId];
        await store.actionPostEmployeeSalaryAsync();
        isDev = false;
      } else {
        // 篩出有被修改的資料，重新整理成API要的格式之後灌進要送出的參數裡面
        store.putEmployeeSalaryParam.companyId = companyValue.value;
        payrollData.value
          .filter((item, index) => check.value[index] === true)
          .forEach((eachItem) => {
            store.putEmployeeSalaryParam.employeeSalaryUpdateDatas.push({
              employeeSalaryId: eachItem.employeeSalaryId,
              performanceBonus: eachItem.performanceBonus,
              certificateAllowance: eachItem.certificateAllowance,
              businessAllowance: eachItem.businessAllowance,
              shiftAllowance: eachItem.shiftAllowance,
              holidayBonus: eachItem.holidayBonus,
              birthdayBonus: eachItem.birthdayBonus,
              severancePay: eachItem.severancePay,
              withholdingItem: eachItem.withholdingItem,
              withholdingTax: eachItem.withholdingTax,
              withholding: eachItem.withholding,
              remark: eachItem.remark,
            });
          });
        await store.actionPutEmployeeSalaryAsync();
        if (store.resultErrorMessage !== "") {
          remindLightBoxSwitch.value = true;
        }
      }
      document.querySelector("body").classList.remove("loading");
    };

    return {
      changeIng,
      editIng,
      check,
      cAll,
      routeLimit,
      store,
      routerLink,
      companySelectData,
      departmentSelectData,
      departmentValue,
      companyValue,
      departmentNameSelect,
      pickDate,
      remindLightBoxSwitch,
      employeeSelectData,
      employeeValue,
      payrollData,
      noneData,
      selectBtnFocus,
      canReset,
      canSave,
      getDepartmentTreeData,
      departmentEvent,
      formatMonth,
      search,
      companyNameChange,
      changeEvent,
      closeEdit,
      checkAll,
      createPayroll,
      sendEvent,
      recalculate,
      resetEvent,
    };
  },
};
</script>
