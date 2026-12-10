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
    <LightBox
      :lightBoxSwitch="resignData.resignLightBoxSwitch"
      :small="false"
      :showCloseBtn="true"
      @closeLightBox="resignData.resignLightBoxSwitch = false"
    >
      <div>
        <div class="light_box_title">離職作業</div>
        <div class="light_form">
          <div class="text_box has_icon date">
            <label class="text_main">
              <Datepicker
                class="date_picker_fit"
                :class="{
                  haveVal: store.getEmployeeSalaryCalculateParam.endDate,
                }"
                week-start="0"
                locale="zh-TW"
                hideOffsetDates
                autoApply
                showNowButton
                nowButtonLabel="TODAY"
                :clearable="true"
                :enableTimePicker="false"
                :format="format"
                v-model="store.getEmployeeSalaryCalculateParam.endDate"
              >
                <template #input-icon>
                  <UseSvg name="date" />
                </template>
              </Datepicker>
              <b
                class="title"
                :class="{
                  focus: store.getEmployeeSalaryCalculateParam.endDate,
                }"
                >離職日期</b
              >
            </label>
          </div>
          <div class="select_box">
            <label class="select_main m_size">
              <select
                required
                v-model="
                  store.getEmployeeSalaryCalculateParam.isCalculateSeverancePay
                "
              >
                <option disabled :value="null">請選擇</option>
                <option :value="true">須給付資遣費</option>
                <option :value="false">無須給付資遣費</option>
              </select>
              <b class="title">資遣費</b>
              <UseSvg name="arrow_b" />
            </label>
          </div>
        </div>
      </div>
      <div class="btn_box jcc ffc mt_1d5rem">
        <a
          href="javascript:;"
          class="btn yellow img_w16 l_size"
          :class="{
            disabled:
              store.getEmployeeSalaryCalculateParam.isCalculateSeverancePay ===
                null || !store.getEmployeeSalaryCalculateParam.endDate,
          }"
          @click="resignData.resignSendEvent"
        >
          <UseSvg name="detail" />
          檢視
        </a>
      </div>
    </LightBox>
    <p class="out_title">{{ title }}</p>
    <div class="tool_box">
      <div class="search_box">
        <template v-if="!editIng">
          <div class="select_box mobile_50">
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
              class="select_box mobile_50"
              :class="{ m_rwd_0: id + 1 === departmentSelectData.length }"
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
                        dropdownDepartment.parentId ===
                        store.selectValue[id - 1]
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
          <div class="select_box" v-show="employeeSelectData.length > 0">
            <label class="select_main">
              <select required @change="search" v-model="employeeValue">
                <!-- <option value="" disabled>員工姓名</option> -->
                <option :value="null">全部</option>
                <template v-for="(item, id) in employeeSelectData" :key="id">
                  <option :value="item.employeeId" v-if="item.status">
                    {{ item.employeeName }}
                  </option>
                </template>
              </select>
              <b class="title">員工姓名</b>
              <UseSvg name="arrow_b"></UseSvg>
            </label>
          </div>
          <div class="text_box has_icon date stop_clear">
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
          <!-- <template v-else>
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
        </template> -->
        </template>
      </div>
      <div class="btn_box listUse" v-if="!changeIng">
        <!-- <a
          href="javascript:;"
          class="btn yellow img_w16"
          @click="createPayroll"
        >
          <UseSvg name="edit"></UseSvg>
          (開發測試用功能) 新增薪資條
        </a> -->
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
        <a href="javascript:;" class="btn green img_w16" @click="exportEvent">
          <UseSvg name="export"></UseSvg>
          匯出公司薪資條
        </a>
        <!-- <a
          href="javascript:;"
          class="btn yellow img_w16"
          @click="recalculate()"
          :class="check.find((e) => e === true) ? null : 'disabled'"
        >
          <UseSvg name="calculator"></UseSvg>
          重新試算(暫無功能)
        </a> -->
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
        <a href="javascript:;" class="btn yellow" @click="closeEdit(true)">
          <img src="@/assets/img/icon/save.svg" />
          存檔
        </a>
        <a href="javascript:;" class="btn gray" @click="closeEdit(false)">
          <img src="@/assets/img/icon/turn-back.svg" />
          返回
        </a>
      </div>
    </div>
    <!-- <p class="mb_1rem c_red">
      *測試時若無薪資條資料，先按新增薪資條，批次修改後儲存，重新整理後就會有一筆測試用的假資料
    </p> -->
    <div
      class="table_box scroll scroll_type"
      :class="{ noDataTable: noneData }"
    >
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
            <th class="tr" v-if="!editIng">
              <span>早退</span>
            </th>
            <th class="tr" v-if="!editIng">
              <span>曠職</span>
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
            <th class="from_tools min_w_120" v-if="!editIng">
              <span>操作</span>
            </th>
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
                      ? dateFactory.dateFormatWithZero(new Date(data.startDate))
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
                <td data-name="全勤獎金" class="c_main tr">
                  <template v-if="!editIng || check[id] === false">
                    {{ data.participationBonus }}
                  </template>
                  <div class="text_box" v-else>
                    <label class="text_main">
                      <input
                        type="number"
                        v-model="data.participationBonus"
                        class="tr"
                      />
                    </label>
                  </div>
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
                <td data-name="早退" class="c_red tr" v-if="!editIng">
                  {{ data.earlyAmount }}
                </td>
                <td data-name="曠職" class="c_red tr" v-if="!editIng">
                  {{ data.notClockAmount }}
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
                <td data-name="操作" class="from_tools c2" v-if="!editIng">
                  <div class="from_tools_box">
                    <a
                      href="javascript:;"
                      class="td_brown"
                      @click="resignData.resignClickEvent(data, false)"
                    >
                      <UseSvg name="file"></UseSvg>
                      離職作業
                    </a>
                    <a
                      href="javascript:;"
                      class="td_brown"
                      @click="resignData.resignClickEvent(data, true)"
                    >
                      <UseSvg name="file"></UseSvg>
                      重新計算
                    </a>
                  </div>
                </td>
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
import { useRouter, onBeforeRouteLeave } from "vue-router";
import UserInformation from "@/components/UserInformation.vue";
import UseSvg from "@/components/ShowSvg.vue";
import Pagination from "@/components/Pagination.vue";
import {
  routeInfo,
  dateFactory,
  format,
  resetEvent,
  getFile,
} from "@/assets/js/common";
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
    const pickDate = ref("");
    const remindLightBoxSwitch = ref(false);
    const payrollData = ref([]);
    const selectBtnFocus = ref(false);
    let changeIng = ref(false);
    let editIng = ref(false);
    let erpUserInfo = null;
    let isDev = false;

    onBeforeRouteLeave(async (to) => {
      // 該事件在跳轉時執行
      const whitelist = ["PayrollList", "PayrollView"];
      // 設置白名單，訪問以下的名稱就可以保留搜尋條件
      if (whitelist.indexOf(to.name) === -1) {
        // 如果不在白名單，就直接reset
        await resetEvent("payroll");
      } else {
        store.listEmployeeSalaryParam = JSON.stringify(
          store.getEmployeeSalaryListParam
        );
        store.departmentSelectData = departmentSelectData.value;
      }
    });

    onMounted(async () => {
      document.querySelector("body").classList.add("loading");
      erpUserInfo = JSON.parse(localStorage.getItem("erpUserInfo"));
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

      if (store.departmentSelectData) {
        departmentSelectData.value = store.departmentSelectData;
      }

      companySelectData.value = storeDropdowns.resultDropdownCompany.infos;

      companyValue.value = erpUserInfo.companyId;
      storeEmployee.employeeParam.companyId = erpUserInfo.companyId;

      if (store.listEmployeeSalaryParam) {
        const res = JSON.parse(store.listEmployeeSalaryParam);

        if (res.companyId !== null) {
          companyValue.value = res.companyId;
          storeEmployee.employeeParam.companyId = res.companyId;
        }
      }

      await storeEmployee.actionGetEmployeeAsync();

      employeeSelectData.value = storeEmployee.resultEmployee.infos;
      pickDate.value = {
        year: new Date().getFullYear(),
        month:
          parseInt(new Date().getMonth()) < 10
            ? `0${new Date().getMonth()}`
            : new Date().getMonth(),
      };

      if (!store.getEmployeeSalaryListParam.employeeId) {
        employeeValue.value = storeEmployee.resultEmployee.infos.find(
          (item) => item.employeeName === erpUserInfo.employeeName
        ).employeeId;
      }

      if (store.listEmployeeSalaryParam) {
        const res = JSON.parse(store.listEmployeeSalaryParam);

        if (res.salaryYear) {
          pickDate.value.year = res.salaryYear;
        }

        if (res.salaryMonth) {
          pickDate.value.month = res.salaryMonth - 1;
        }

        if (res.employeeId !== null) {
          employeeValue.value = res.employeeId;
          store.getEmployeeSalaryListParam.employeeId = res.employeeId;
        }
      }

      document.querySelector("body").classList.remove("loading");
      await search();
    });

    const getDepartmentTreeData = (data) => {
      departmentSelectData.value = data;
      let i = data.length;
      while (i--) i === 0 ? null : store.selectValue.push(null);
    };

    const departmentEvent = async (selectId) => {
      let nullSwitch;
      for (let i in store.selectValue) {
        if (nullSwitch) store.selectValue[i] = null;
        if (parseInt(store.selectValue[i]) === selectId) nullSwitch = true;
        if (store.selectValue[i] === null) {
          if (parseInt(i) === 0) {
            departmentValue.value = null;
            storeEmployee.employeeParam.departmentId = null;
          }
          nullSwitch = true;
        } else {
          departmentValue.value = parseInt(store.selectValue[i]);
          storeEmployee.employeeParam.departmentId = parseInt(
            store.selectValue[i]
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

    const formatMonth = (date) =>
      `${date.year}/${
        date.month + 1 < 10 ? "0" + (date.month + 1) : date.month + 1
      }`;

    const search = async () => {
      document.querySelector("body").classList.add("loading");
      store.getEmployeeSalaryListParam.companyId = companyValue.value;
      store.getEmployeeSalaryListParam.employeeId = employeeValue.value;
      store.getEmployeeSalaryListParam.departmentId = departmentValue.value;
      store.getEmployeeSalaryListParam.salaryYear = pickDate.value.year;
      store.getEmployeeSalaryListParam.salaryMonth =
        parseInt(pickDate.value.month) + 1;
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
      store.selectValue = [null];
      storeEmployee.employeeParam.companyId = companyValue.value;
      storeEmployee.employeeParam.departmentId = null;
      await storeEmployee.actionGetEmployeeAsync();
      employeeSelectData.value = storeEmployee.resultEmployee.infos;
      document.querySelector("body").classList.remove("loading");
      employeeValue.value = null;
      departmentValue.value = null;
      await search();
    };

    const createPayroll = async () => {
      // 開發用的功能，原始資料庫裡本來沒有薪資條資料，這是用來強制新增的
      isDev = true;
      store.getEmployeeSalaryCalculateParam.isCalculateSeverancePay = true;
      store.getEmployeeSalaryCalculateParam.companyId = companyValue.value;
      store.getEmployeeSalaryCalculateParam.employeeId = employeeValue.value;
      store.getEmployeeSalaryCalculateParam.endDate =
        dateFactory.dateFormatWithZero(new Date());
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

    const closeEdit = async (save) => {
      document.querySelector("body").classList.add("loading");
      if (save) {
        if (isDev) {
          // 開發用功能，直接強制新增一筆
          store.postEmployeeSalaryParam.endTime = "2023-06-27";
          store.postEmployeeSalaryParam.employeeIds = [15];
          await store.actionPostEmployeeSalaryAsync();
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
                participationBonus: eachItem.participationBonus,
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
      }
      check.value.forEach((item, id) => (check.value[id] = false));

      await search();
      changeIng.value = false;
      editIng.value = false;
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
        selectBtnFocus.value =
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
      // document.querySelector("body").classList.add("loading");
      // let dateBefore = (new Date() - 86400000)
      // let employeeList = [];
      // payrollData.value.forEach((item, index) => {
      //   if (
      //     check.value[index] === true &&
      //     employeeList.indexOf(item.employeeId) < 0
      //   ) {
      //     employeeList.push(item.employeeId);
      //   }
      // });
      // store.getEmployeeSalaryCalculateParam.endDate = new Date(dateBefore).toLocaleDateString()
      // store.getEmployeeSalaryCalculateParam.companyId = companyValue.value;
      // for (let i in employeeList) {
      //   store.getEmployeeSalaryCalculateParam.employeeId = parseInt(employeeList[i]);
      //   await store.actionGetEmployeeSalaryCalculateAsync();
      // }
      // await search();
      // document.querySelector("body").classList.remove("loading");
    };

    const resignData = ref({
      resignLightBoxSwitch: false,
      ids: null,
      resignClickEvent: async (data, isCalculation) => {
        resignData.value.ids = data.employeeSalaryId;
        if (isCalculation) {
          document.querySelector("body").classList.add("loading");

          const getLastDayOfMonth = (year, month) => {
            const lastDay = new Date(year, month + 1, 0).getDate();
            return `${year}/${String(month + 1).padStart(2, "0")}/${String(
              lastDay
            ).padStart(2, "0")}`;
          };

          store.getEmployeeSalaryCalculateParam.employeeId = data.employeeId;
          store.getEmployeeSalaryCalculateParam.companyId = data.companyId;
          store.getEmployeeSalaryCalculateParam.isCalculateSeverancePay = false;
          store.getEmployeeSalaryCalculateParam.isResign = false;
          store.getEmployeeSalaryCalculateParam.endDate = getLastDayOfMonth(
            pickDate.value.year,
            parseInt(pickDate.value.month)
          );
          await store.actionGetEmployeeSalaryCalculateAsync();

          resignData.value.routerEvent(true);
          document.querySelector("body").classList.remove("loading");
        } else {
          resignData.value.resignLightBoxSwitch = true;
          store.getEmployeeSalaryCalculateParam.employeeId = data.employeeId;
          store.getEmployeeSalaryCalculateParam.companyId = data.companyId;
          store.getEmployeeSalaryCalculateParam.isResign = true;
          store.getEmployeeSalaryCalculateParam.endDate = ""
          store.getEmployeeSalaryCalculateParam.isCalculateSeverancePay = null
        }
      },
      resignSendEvent: async () => {
        document.querySelector("body").classList.add("loading");

        store.getEmployeeSalaryCalculateParam.endDate = store
          .getEmployeeSalaryCalculateParam.endDate
          ? new Date(
              store.getEmployeeSalaryCalculateParam.endDate
            ).toLocaleDateString()
          : "";

        await store.actionGetEmployeeSalaryCalculateAsync();

        resignData.value.routerEvent(false);
      },
      routerEvent: async (isCalculation) => {
        store.postEmployeeSalaryParam.employeeDatas = [];
        store.resultEmployeeSalaryPDF.infos = [];

        store.resultEmployeeSalaryCalculateList.info.endDate =
          store.getEmployeeSalaryCalculateParam.endDate;
        store.resultEmployeeSalaryPDF.infos.push(
          store.resultEmployeeSalaryCalculateList.info
        );
        store.postEmployeeSalaryParam.employeeDatas.push({
          employeeId: store.getEmployeeSalaryCalculateParam.employeeId,
          isResign: store.getEmployeeSalaryCalculateParam.isResign,
        });
        store.postEmployeeSalaryParam.endTime =
          store.getEmployeeSalaryCalculateParam.endDate;
        store.postEmployeeSalaryParam.isCalculateSeverancePay =
          store.getEmployeeSalaryCalculateParam.isCalculateSeverancePay;
        resignData.value.resignLightBoxSwitch = false;

        document.querySelector("body").classList.remove("loading");
        router.push({
          name: "PayrollView",
          params: { ids: resignData.value.ids, type: isCalculation ? 4 : 3 },
        });
      },
    });

    const exportEvent = async () => {
      document.querySelector("body").classList.add("loading");

      const companyName = companySelectData.value.find(
        (item) => item.value === companyValue.value
      );

      store.getDownloadCompanyEmployeeSalaryPDFParam.companyId =
        companyValue.value;
      store.getDownloadCompanyEmployeeSalaryPDFParam.salaryYear =
        pickDate.value.year;
      store.getDownloadCompanyEmployeeSalaryPDFParam.salaryMonth =
        parseInt(pickDate.value.month) + 1;

      await store.actionGetDownloadCompanyEmployeeSalaryPDFAsync();

      let url = window.URL.createObjectURL(
        new Blob([store.resultDownloadCompanyEmployeeSalaryPDF.info])
      );
      let link = document.createElement("a");
      link.style.display = "none";
      link.href = url;
      link.setAttribute(
        "download",
        `${companyName.text}-${store.getDownloadCompanyEmployeeSalaryPDFParam.salaryYear}年${store.getDownloadCompanyEmployeeSalaryPDFParam.salaryMonth}月員工薪資條.pdf`
      );
      document.body.appendChild(link);
      link.click();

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
      pickDate,
      remindLightBoxSwitch,
      employeeSelectData,
      employeeValue,
      payrollData,
      noneData,
      selectBtnFocus,
      resignData,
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
      dateFactory,
      format,
      exportEvent,
    };
  },
};
</script>
