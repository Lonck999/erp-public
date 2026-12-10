<template>
  <div class="content_box">
    <UserInformation />
    <LightBox :lightBoxSwitch="remindLightBoxSwitch" :small="true">
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/warning.svg" />
        <p>
          {{ store.resultErrorMessage }}
        </p>
      </div>
      <div class="btn_box jcc">
        <a href="javascript:;" class="btn deep l_size long_size" @click="remindLightBoxSwitch = false">
          關閉
        </a>
      </div>
    </LightBox>
    <LightBox :lightBoxSwitch="reason" class="small">
      <div class="light_remind_text normal">
        <template v-for="(item, id) in clockRemarkList" :key="id">
          <template v-if="id === 0">
            <p><img src="@/assets/img/icon/warning.svg" /></p>
            <div class="light_box_title">
              {{ item.type === "上班" ? "上班卡過早" : "下班卡過晚" }}異常
            </div>
            <p class="mb_1rem">打卡日期：{{ item.date }}</p>
            <div class="select_box">
              <label class="select_main m_size">
                <select required v-model="abnormalData.abnormalValue" @change="abnormalData.abnormalSelectEvent">
                  <option value="another">自行填寫</option>
                  <template v-if="abnormalData.isFormatEarlyLateAlert">
                    <template v-for="(item, id) in abnormalData.abnormalSelect" :key="id">
                      <option :value="item.optionText">
                        {{ item.optionText }}
                      </option>
                    </template>
                  </template>
                </select>
                <b class="title">填寫原因</b>
                <ShowSvg name="arrow_b" />
              </label>
            </div>
            <div class="textarea_box full mt_1d5rem" v-if="abnormalData.abnormalValue === 'another'">
              <label>
                <textarea name="overtimeRemark" cols="30" rows="10" v-model="storeClock.putClockRemarkParam.remark"
                  maxlength="10" />

                <b class="title">填寫異常原因</b>
                <span class="textCount">
                  {{ storeClock.putClockRemarkParam.remark.length ?? 0 }} /
                  10</span>
              </label>
            </div>
          </template>
        </template>
      </div>
      <div class="btn_box jcc">
        <button class="btn gray l_size" :class="{
          disabled: storeClock.putClockRemarkParam.remark.length <= 0,
        }" @click="sendReason">
          送出
        </button>
      </div>
    </LightBox>
    <p class="out_title">{{ title }}</p>
    <div class="tool_box">
      <div class="btn_box listUse">
        <router-link v-if="routeLimit_Compensate.isCreate" :to="{ path: '/Compensate/IN' }" class="btn yellow">
          <img src="@/assets/img/icon/add.svg" />
          補卡
        </router-link>
        <router-link v-if="routeLimit_Overtime.isCreate" :to="{ name: 'OvertimeAdd' }" class="btn yellow">
          <img src="@/assets/img/icon/add.svg" />
          加班
        </router-link>
        <router-link v-if="routeLimit_BusinessTrip.isCreate" :to="{ name: 'BusinessTripAdd' }" class="btn yellow">
          <img src="@/assets/img/icon/add.svg" />
          外出
        </router-link>
        <router-link v-if="routeLimit_DayOff.isCreate" :to="{ name: 'DayOffAdd' }" class="btn yellow">
          <img src="@/assets/img/icon/add.svg" />
          請假
        </router-link>
        <router-link v-if="routeLimit_Holiday.isRead" :to="{ name: 'HolidayView' }" class="btn yellow">
          <img src="@/assets/img/icon/add.svg" />
          變更休息日
        </router-link>
      </div>
    </div>
    <div class="tabs_box">
      <div class="papa_tab_box">
        <a href="javascript:;" class="papa_tab" :class="{ focus: tabSelect === 'calendar' }"
          @click="tabChange('calendar')">
          <b>出勤紀錄</b>
        </a>
        <a href="javascript:;" class="papa_tab" :class="{ focus: tabSelect === 'workhourAttendanc' }"
          @click="tabChange('workhourAttendanc')">
          <b>出勤統計</b>
        </a>
        <a href="javascript:;" class="papa_tab" :class="{ focus: tabSelect === 'leaveCount' }"
          @click="tabChange('leaveCount')">
          <b>休假統計</b>
        </a>
      </div>
    </div>
    <template v-if="tabSelect === 'calendar'">
      <!-- <a href="javascript:;" @click="createFakeCalendar">測試按鍵</a> -->
      <div class="cal_box" :class="{ has_list: 'title' in calendarList }">
        <VueCal class="vuecal--green-theme vuecal--full-height-delete attendance stop_add"
          :disable-views="['years', 'week', 'day']" :time="false" :timeCellHeight="50" :clickToNavigate="true"
          :dblclickToNavigate="false" v-model:active-view="activeView" hide-view-selector locale="zh-hk" small
          start-week-on-sunday :events="store.calendar" events-on-month-view="short" @view-change="viewChange($event)">
          <template #cell-content="{ cell, events }">
            <!-- {{ events }} -->
            <div class="calendar_event_box" @click="calendarClickEvent(events)">
              <p :data-date="cell.formattedDate" class="date">
                {{ cell.content }}
              </p>
              <p class="calendar_event" v-for="(data, id) in events">
                <b v-if="data.title" :class="data ? data.class : null">{{
                  data ? data.title : null
                }}</b>
                <template v-if="data.attendanceTypes.length > 0">
                  <template v-for="(types, typesId) in data.attendanceTypes">
                    <b class="attendance_types" :class="types.cssClass">
                      {{ types.typeName }}
                      <i v-if="types.attendanceKind !== '08'">
                        {{ types.typeHour }}
                        小時
                      </i>
                    </b>
                  </template>
                </template>

                <b class="clock" v-if="data.isFreeClockIn && data.calendarType === '00'">
                  上班免打卡
                </b>
                <b v-else-if="data.isYetClock || data.partTimeNotClock" class="clock out"> 缺卡 </b>
                <b v-else-if="data.clockInDate" class="clock" :class="{ out: !data.isClockIn }">
                  {{ data.clockInDate }}
                  <u class="show_remark" v-if="data.earlyRemark">
                    <ShowSvg name="detail" />
                    <sub>
                      {{ data.earlyRemark }}
                    </sub>
                  </u>

                  <!-- 認列紀錄 -->
                  <p class="clock out" v-if="data.recognitionClockInDate">({{ data.recognitionClockInDate }})</p>

                  <i v-if="data.isClockAmendIn">補卡</i>
                  <i v-else>上班{{ data.isClockIn ? "" : "異常" }}</i>
                </b>

                <b class="clock" v-if="data.isFreeClockOut && data.calendarType === '00'">
                  下班免打卡
                </b>
                <b v-else-if="
                  !data.clockOutDate &&
                  data.clockInDate &&
                  !data.isClockAmendOut && !data.partTimeNotClock
                " class="clock out">
                  下班未打卡
                </b>
                <b v-else-if="data.clockOutDate" class="clock" :class="{ out: !data.isClockOut }">
                  {{ data.clockOutDate }}
                  <u class="show_remark" v-if="data.lateRemark">
                    <ShowSvg name="detail" />
                    <sub>
                      {{ data.lateRemark }}
                    </sub>
                  </u>

                  <!-- 認列紀錄 -->
                  <p class="clock out" v-if="data.recognitionClockOutDate">({{ data.recognitionClockOutDate }})</p>

                  <i v-if="data.isClockAmendOut">補卡</i><i v-else>下班{{ data.isClockOut ? "" : "異常" }}</i>
                </b>
                <b class="clock out" v-if="data.earlyMin > 0">
                  早退(分)
                  <i>{{ data.earlyMin.toString().split(".")[0] }}</i>
                </b>
                <b class="clock out" v-if="data.lateMin > 0">
                  遲到(分)
                  <i>{{ data.lateMin.toString().split(".")[0] }}</i>
                </b>
              </p>
            </div>
          </template>
        </VueCal>
      </div>
      <ul class="rwd_calendar_list" v-if="
        'title' in calendarList ||
        calendarList.isFreeClockIn ||
        calendarList.isFreeClockOut
      ">
        <li class="rwd_calendar_list_date">{{ calendarList?.date }}</li>
        <li v-if="calendarList?.title">
          {{ calendarList?.title }}
        </li>
        <li class="rwd_calendar_list_title" v-if="calendarList.isFreeClockIn">
          上班免打卡
        </li>
        <li class="rwd_calendar_list_title" v-if="calendarList.isFreeClockOut">
          下班免打卡
        </li>
        <li :class="{
          c_out: !calendarList?.isClockIn && !calendarList?.isClockAmendIn,
        }" v-if="!calendarList?.isYetClock && calendarList?.clockInDate">
          <p class="rwd_calendar_list_title">
            {{ calendarList.isClockAmendIn ? "補卡" : "上班" }}
            <template v-if="!calendarList?.isClockIn && !calendarList?.isClockAmendIn">異常</template>
          </p>
          <p class="rwd_calendar_list_content">
            {{ calendarList?.clockInDate }} {{ '(09:00)' }}
          </p>
          <p class="rwd_calendar_list_remark" v-if="calendarList?.earlyRemark">
            過早：{{ calendarList.earlyRemark }}
          </p>
        </li>
        <li :class="{
          c_out: !calendarList?.isClockOut && !calendarList?.isClockAmendOut,
        }" v-if="!calendarList?.isYetClock && calendarList?.clockOutDate">
          <p class="rwd_calendar_list_title">
            {{ calendarList?.isClockAmendOut ? "補卡" : "下班"
            }}<template v-if="!calendarList?.isClockOut && !calendarList?.isClockAmendOut">異常</template>
          </p>
          <p class="rwd_calendar_list_content">
            {{ calendarList?.clockOutDate }} {{ '(18:00)' }}
          </p>
          <p class="rwd_calendar_list_remark" v-if="calendarList?.lateRemark">
            過晚：{{ calendarList.lateRemark }}
          </p>
        </li>
        <li v-if="calendarList?.isYetClock" class="c_out">缺卡</li>
        <li v-if="
          !calendarList.clockOutDate &&
          calendarList.clockInDate &&
          !calendarList.isClockAmendOut
        " class="c_out">
          下班未打卡
        </li>
        <li class="c_out" v-if="calendarList?.earlyMin > 0">
          <p class="rwd_calendar_list_title">早退(分)</p>
          <p class="rwd_calendar_list_content">
            {{ calendarList?.earlyMin.toString().split(".")[0] }}
          </p>
        </li>
        <li class="c_out" v-if="calendarList?.lateMin > 0">
          <p class="rwd_calendar_list_title">遲到(分)</p>
          <p class="rwd_calendar_list_content">
            {{ calendarList?.lateMin.toString().split(".")[0] }}
          </p>
        </li>
        <template v-for="(data, id) in calendarList?.attendanceTypes" :key="id">
          <li v-if="data?.typeName" :class="data.cssClass">
            <p class="rwd_calendar_list_title">{{ data?.typeName }}</p>
            <p v-if="data?.attendanceKind !== '08' && data?.typeHour" class="rwd_calendar_list_content">
              {{ data.typeHour }}小時
            </p>
          </li>
        </template>
      </ul>
    </template>
    <template v-if="tabSelect === 'workhourAttendanc'">
      <div class="tool_box">
        <div class="search_box">
          <div class="text_box has_icon date">
            <label class="text_main">
              <Datepicker class="date_picker_fit" :class="{ haveVal: pickDate }" week-start="0" locale="zh-TW"
                hideOffsetDates autoApply showNowButton nowButtonLabel="TODAY" :clearable="true"
                :enableTimePicker="false" :format="formatMonth" v-model="pickDate" month-picker @update:model-value="
                  getApiData('workhourAttendancApi', pickDate)
                  ">
                <template #input-icon>
                  <ShowSvg name="date" />
                </template>
              </Datepicker>
              <b class="title" :class="{ focus: pickDate }">查詢時間</b>
            </label>
          </div>
        </div>
      </div>
      <div class="table_box">
        <table>
          <thead>
            <tr>
              <th class="tc">
                <span>出勤月份</span>
              </th>
              <th class="tc">
                <span>實際工時</span>
              </th>
              <th class="tc">
                <span>補卡 (次)</span>
              </th>
              <th class="tc">
                <span>加班</span>
              </th>
              <th class="tc">
                <span>外出 (次)</span>
              </th>
              <th class="tc">
                <span>請假</span>
              </th>
              <th class="tc">
                <span>遲到 (分)</span>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="pickDate">
              <td data-name="出勤月份" class="tc">
                <template v-if="pickDate">
                  {{ pickDate.year }}/{{
                    pickDate.month + 1 < 10 ? `0${pickDate.month + 1}` : pickDate.month + 1 }} </template>
              </td>
              <td data-name="實際工時" class="tc">
                {{ employeeWorkhourAttendancData.workHour }}

                <!-- 認列工時 -->
                <span class="red" v-if="employeeWorkhourAttendancData.recognitionWorkingHours">({{
                  employeeWorkhourAttendancData.recognitionWorkingHours }})</span>
              </td>
              <td data-name="補卡 (次)" class="tc">
                {{ employeeWorkhourAttendancData.clockAmendCount }}
              </td>
              <td data-name="加班" class="tc">
                {{ employeeWorkhourAttendancData.workOvertimeHour }}
              </td>
              <td data-name="外出 (次)" class="tc">
                {{ employeeWorkhourAttendancData.gooutCount }}
              </td>
              <td data-name="請假" class="tc">
                {{ employeeWorkhourAttendancData.leaveHour }}
              </td>
              <td data-name="遲到 (日)" class="tc">
                {{ Math.floor(employeeWorkhourAttendancData.lateMin) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-if="!pickDate" class="noDataText"></div>
    </template>

    <template v-if="tabSelect === 'leaveCount'">
      <div class="tool_box">
        <div class="search_box">
          <div class="select_box l_size">
            <label class="select_main">
              <select required v-model="store.getEmployeeLeaveCountParam.leaveType"
                @change="getApiData('leaveCountApi')">
                <option :value="null">全部</option>
                <template v-for="(item, id) in dropdownLeaveTypeList" :key="id">
                  <option :value="item.value">
                    {{ item.text }}
                  </option>
                </template>
              </select>
              <b class="title">假別</b>
              <ShowSvg name="arrow_b" />
            </label>
          </div>
        </div>
      </div>
      <div class="table_box scroll">
        <table>
          <thead>
            <tr>
              <th class="sort w_150">
                <span>假別<a href="javascript:;" class="sort" @click="sort('leaveTypeName', $event)">
                    <ShowSvg name="sort"></ShowSvg>
                  </a></span>
              </th>
              <th class="sort tc w_100">
                <span>可用時數
                  <a href="javascript:;" class="sort" @click="sort('leaveCanHour', $event)">
                    <ShowSvg name="sort"></ShowSvg>
                  </a>
                </span>
              </th>
              <th class="sort tc w_100">
                <span>本月使用<a href="javascript:;" class="sort" @click="sort('leaveMonthHour', $event)">
                    <ShowSvg name="sort"></ShowSvg>
                  </a></span>
              </th>
              <th class="sort tc w_100">
                <span>累計使用<a href="javascript:;" class="sort" @click="sort('applyHour', $event)">
                    <ShowSvg name="sort"></ShowSvg>
                  </a></span>
              </th>
              <th class="sort tc w_100">
                <span>剩餘時數
                  <a href="javascript:;" class="sort" @click="sort('leaveCanHour', $event)">
                    <ShowSvg name="sort"></ShowSvg>
                  </a>
                </span>
              </th>
              <th class="sort tc w_200">
                <span>有效區間<a href="javascript:;" class="sort" @click="sort('leaveStartDate', $event)">
                    <ShowSvg name="sort"></ShowSvg>
                  </a></span>
              </th>
              <th class="sort">
                <span>備註</span>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, id) in store.resultEmployeeLeaveCount.infos" :key="id">
              <td data-name="假別">
                {{ item.leaveTypeName }}
              </td>
              <td data-name="可用時數" class="tc">
                {{ item.leaveHour }}
              </td>
              <td data-name="本月使用" class="tc">
                {{ item.leaveMonthHour ?? 0 }}
                <template v-if="item.applyCurrentMonthHour">
                  <span class="c_main">({{ item.applyCurrentMonthHour }})</span>
                </template>
              </td>
              <td data-name="累計使用" class="tc">
                {{ item.leaveUsedHour }}
                <template v-if="item.applyHour">
                  <span class="c_main">({{ item.applyHour }})</span>
                </template>
              </td>
              <td data-name="剩餘時數" class="tc">
                {{ item.leaveCanHour }}
              </td>
              <td data-name="有效區間" class="tc">
                <div class="time_range tc">
                  <p class="c_main">
                    {{
                      item.leaveStartDate
                        ? dateFactory.dateFormatWithZero(
                          new Date(item.leaveStartDate)
                        )
                        : ""
                    }}
                  </p>
                  <p>
                    {{
                      item.leaveEndDate
                        ? dateFactory.dateFormatWithZero(
                          new Date(item.leaveEndDate)
                        )
                        : ""
                    }}
                  </p>
                </div>
              </td>
              <td data-name="備註">
                {{ item.remark }}
                <template v-if="item.applyHour">
                  <span class="c_main">簽核中時數 : {{ item.applyHour }}小時</span>
                </template>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-if="store.resultEmployeeLeaveCount.infos.length === 0" class="noDataText"></div>
    </template>
  </div>
</template>

<script>
import { ref, computed, onMounted } from "vue";
import UserInformation from "@/components/UserInformation.vue";
import VueCal from "vue-cal";
import "vue-cal/dist/vuecal.css";
import { routeInfo, format, dateFactory } from "@/assets/js/common";
import { useStoreAttendance } from "@/store/attendance";
import { useStoreClock } from "@/store/clock";
import ShowSvg from "@/components/ShowSvg.vue";
import { useStoreDropdowns } from "@/store/dropdowns";
import { useStoreCompanyOption } from "@/store/companyOptionDetail";
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/src/VueDatePicker/style/main.scss";
import LightBox from "@/components/LightBox.vue";

export default {
  props: {
    title: String,
  },
  components: { UserInformation, VueCal, ShowSvg, Datepicker, LightBox },
  setup() {
    // 按鈕權限
    const routeLimit_Compensate = computed(() =>
      routeInfo.value.find((item) => item.menuName === "CompensateList")
    );
    const routeLimit_BusinessTrip = computed(() =>
      routeInfo.value.find((item) => item.menuName === "BusinessTripList")
    );
    const routeLimit_Overtime = computed(() =>
      routeInfo.value.find((item) => item.menuName === "OvertimeList")
    );
    const routeLimit_Holiday = computed(() =>
      routeInfo.value.find((item) => item.menuName === "HolidayView")
    );
    const routeLimit_DayOff = computed(() =>
      routeInfo.value.find((item) => item.menuName === "DayOffList")
    );

    const store = useStoreAttendance();
    const storeOption = useStoreCompanyOption();
    const storeDropdowns = useStoreDropdowns();
    const storeClock = useStoreClock();
    const activeView = ref("month");
    const tabSelect = ref("calendar");
    const dropdownLeaveTypeList = ref([]);
    const pickDate = ref("");
    const remindLightBoxSwitch = ref(false);
    const employeeWorkhourAttendancData = ref([]);
    const clockRemarkList = ref([]);
    const reason = ref(false);
    const calendarList = ref({});

    onMounted(async () => {
      store.$reset();
      storeOption.$reset();
      storeDropdowns.$reset();
      storeClock.$reset();
      await getApiData("calendarApi");
      storeOption.getCompanyOptionParam.companyId = JSON.parse(
        localStorage.getItem("erpUserInfo")
      ).companyId;
      storeOption.getCompanyOptionParam.systemOptionId = 1;
      await storeOption.actionGetCompanyOptionAsync();
      abnormalData.value.abnormalSelect = storeOption.resultDataBox.infos;
    });

    const viewChange = async (calendar) => {
      if (calendar.view === "month")
        await getApiData("calendarApi", calendar.startDate);
    };

    const getApiData = async (callApi, date = new Date()) => {
      document.querySelector("body").classList.add("loading");
      const calendarApi = async () => {
        let count = {
          month: date.getMonth(),
          year: date.getFullYear(),
        };
        store.calendar = [];
        for (let i = 0; i < 3; i++) {
          if (count.month < 1) {
            count.month = 12;
            count.year--;
          } else if (count.month > 12) {
            count.month = 1;
            count.year++;
          }
          store.getEmployeeAttendanceParam.searchMonth = count.month;
          store.getEmployeeAttendanceParam.searchYear = count.year;
          count.month++;
          await store.actionGetEmployeeAttendanceAsync();
          if (store.resultErrorMessage !== "") {
            remindLightBoxSwitch.value = true;
          } else {
            if (store.resultEmployeeAttendance.infos)
              store.resultEmployeeAttendance.infos.forEach((item) => {
                if (item.isEarly && !item.earlyRemark) {
                  clockRemarkList.value.push({
                    isEarly: item.isEarly,
                    isLate: item.isLate,
                    clockId: item.clockId,
                    date: item.attendanceDate.split("T")[0],
                    type: "上班",
                  });
                }
                if (item.isLate && !item.lateRemark) {
                  clockRemarkList.value.push({
                    isEarly: item.isEarly,
                    isLate: item.isLate,
                    clockId: item.clockId,
                    date: item.attendanceDate.split("T")[0],
                    type: "下班",
                  });
                }
                store.calendar.push({
                  earlyMin: item.earlyMin,
                  lateMin: item.lateMin,
                  lateRemark: item.lateRemark,
                  earlyRemark: item.earlyRemark,
                  isYetClock: item.isYetClock,
                  class: item.cssClass,
                  start: item.attendanceDate.split("T")[0],
                  end: item.attendanceDate.split("T")[0],
                  title: item.dayTitle,
                  calendarType: item.calendarType,
                  isClockAmendIn: item.isClockAmendIn,
                  isClockAmendOut: item.isClockAmendOut,
                  isClockIn: item.isClockIn,
                  isClockOut: item.isClockOut,
                  attendanceTypes: item.attendanceTypes,
                  clockInDate: item.clockInDate
                    ? dateFactory.timeFormatWithZeroDeleteSec(
                      new Date(item.clockInDate)
                    )
                    : "",
                  clockOutDate: item.clockOutDate
                    ? dateFactory.timeFormatWithZeroDeleteSec(
                      new Date(item.clockOutDate)
                    )
                    : "",
                  isFreeClockIn: item.isFreeClockIn,
                  isFreeClockOut: item.isFreeClockOut,
                  recognitionClockInDate: item.recognitionClockInDate ? dateFactory.timeFormatWithZeroDeleteSec(
                    new Date(item.recognitionClockInDate)
                  )
                    : "",
                  recognitionClockOutDate: item.recognitionClockOutDate ? dateFactory.timeFormatWithZeroDeleteSec(
                    new Date(item.recognitionClockOutDate)
                  )
                    : "",
                  partTimeNotClock: item.partTimeNotClock,
                });
              });
          }
        }
        reason.value = clockRemarkList.value.length > 0;
      };

      const workhourAttendancApi = async () => {
        if (!date) return (store.resultEmployeeWorkhourAttendanc = []);
        if ("year" in date) {
          store.getEmployeeWorkhourAttendancParam.searchYear = date.year;
          store.getEmployeeWorkhourAttendancParam.searchMonth = date.month + 1;
        } else {
          pickDate.value = {
            year: new Date(date).getFullYear(),
            month: new Date(date).getMonth(),
          };
          store.getEmployeeWorkhourAttendancParam.searchYear =
            pickDate.value.year;
          store.getEmployeeWorkhourAttendancParam.searchMonth =
            pickDate.value.month + 1;
        }

        await store.actionGetEmployeeWorkhourAttendancAsync();
        if (store.resultErrorMessage !== "") remindLightBoxSwitch.value = true;
        employeeWorkhourAttendancData.value =
          store.resultEmployeeWorkhourAttendanc.info ?? [];
      };

      const leaveCountApi = async () => {
        await Promise.all([
          store.actionGetEmployeeLeaveCountAsync(),
          storeDropdowns.actionGetDropdownLeaveTypeAsync(),
        ]);
        // await store.actionGetEmployeeLeaveCountAsync();
        // await storeDropdowns.actionGetDropdownLeaveTypeAsync();
        dropdownLeaveTypeList.value = storeDropdowns.resultDropdownLeaveType;
        if (store.resultErrorMessage !== "") remindLightBoxSwitch.value = true;
      };

      if (callApi === "calendarApi") await calendarApi();
      if (callApi === "workhourAttendancApi") await workhourAttendancApi();
      if (callApi === "leaveCountApi") await leaveCountApi();
      document.querySelector("body").classList.remove("loading");
    };

    const tabChange = async (tabName) => {
      tabSelect.value = tabName;
      if (tabName === "calendar") await getApiData("calendarApi");
      else if (tabName === "workhourAttendanc")
        await getApiData("workhourAttendancApi");
      else await getApiData("leaveCountApi");
    };

    const formatMonth = (date) => `${date.year}/${date.month + 1}`;

    const sendReason = async () => {
      storeClock.putClockRemarkParam.clockId = clockRemarkList.value[0].clockId;
      storeClock.putClockRemarkParam.clockType =
        clockRemarkList.value[0].type === "上班" ? "IN" : "OUT";
      await storeClock.actionPutClockRemarkAsync();
      if (storeClock.resultErrorMessage !== "") {
        store.resultErrorMessage = storeClock.resultErrorMessage;
        remindLightBoxSwitch.value = true;
      }

      clockRemarkList.value.shift();
      if (clockRemarkList.value.length <= 0) {
        reason.value = false;
      }

      storeClock.putClockRemarkParam.remark = "";
      await getApiData("calendarApi");
    };

    const calendarClickEvent = (e) => {
      if (
        (e[0] &&
          (e[0].title ||
            e[0].attendanceTypes.length > 0 ||
            e[0].clockInDate ||
            e[0].clockOutDate ||
            e[0].isYetClock)) ||
        e[0].isFreeClockIn ||
        e[0].isFreeClockOut
      ) {
        calendarList.value = {
          date: dateFactory.dateFormatWithZero(new Date(e[0].start)),
          title: e[0].title,
          attendanceTypes: e[0].attendanceTypes,
          clockInDate: e[0].clockInDate,
          clockOutDate: e[0].clockOutDate,
          isClockIn: e[0].isClockIn,
          isClockOut: e[0].isClockOut,
          isClockAmendIn: e[0].isClockAmendIn,
          isClockAmendOut: e[0].isClockAmendOut,
          isYetClock: e[0].isYetClock,
          earlyMin: e[0].earlyMin,
          lateMin: e[0].lateMin,
          earlyRemark: e[0].earlyRemark,
          lateRemark: e[0].lateRemark,
          isFreeClockIn: e[0].isFreeClockIn,
          isFreeClockOut: e[0].isFreeClockOut,
        };
      } else {
        calendarList.value = {};
      }
    };

    const createFakeCalendar = () => {
      store.calendar = [
        {
          class: "H_01",
          start: "2023/04/01",
          end: "2023/04/01",
          title: "特休(年假)",
          attendanceTypes: [],
        },
        {
          class: "H_02",
          start: "2023/04/02",
          end: "2023/04/02",
          title: "補休",
          attendanceTypes: [],
        },
        {
          class: "H_03",
          start: "2023/04/03",
          end: "2023/04/03",
          title: "婚假",
          attendanceTypes: [],
        },
        {
          class: "H_04",
          start: "2023/04/04",
          end: "2023/04/04",
          title: "喪假",
          attendanceTypes: [],
        },
        {
          class: "H_05",
          start: "2023/04/05",
          end: "2023/04/05",
          title: "病假",
          attendanceTypes: [],
        },
        {
          class: "H_06",
          start: "2023/04/06",
          end: "2023/04/06",
          title: "生理假",
          attendanceTypes: [],
        },
        {
          class: "H_07",
          start: "2023/04/07",
          end: "2023/04/07",
          title: "事假",
          attendanceTypes: [],
        },
        {
          class: "H_08",
          start: "2023/04/08",
          end: "2023/04/08",
          title: "家庭照顧假",
          attendanceTypes: [],
        },
        {
          class: "H_09",
          start: "2023/04/09",
          end: "2023/04/09",
          title: "公假",
          attendanceTypes: [],
        },
        {
          class: "H_10",
          start: "2023/04/10",
          end: "2023/04/10",
          title: "產假",
          attendanceTypes: [],
        },
        {
          class: "H_11",
          start: "2023/04/11",
          end: "2023/04/11",
          title: "產檢假",
          attendanceTypes: [],
        },
        {
          class: "H_12",
          start: "2023/04/12",
          end: "2023/04/12",
          title: "陪產檢及陪產假",
          attendanceTypes: [],
        },
        {
          class: "H_13",
          start: "2023/04/13",
          end: "2023/04/13",
          title: "安胎假",
          attendanceTypes: [],
        },
        {
          class: "H_14",
          start: "2023/04/14",
          end: "2023/04/14",
          title: "公傷病假",
          attendanceTypes: [],
        },
        {
          class: "H_15",
          start: "2023/04/15",
          end: "2023/04/15",
          title: "育嬰假",
          attendanceTypes: [],
        },
        {
          class: "H_99",
          start: "2023/04/16",
          end: "2023/04/16",
          title: "其他",
          attendanceTypes: [],
        },
        {
          class: "B_00",
          start: "2023/04/17",
          end: "2023/04/17",
          title: "補班",
          attendanceTypes: [],
        },
        {
          class: "B_02",
          start: "2023/04/18",
          end: "2023/04/18",
          title: "調整放假",
          attendanceTypes: [],
        },
        {
          class: "B_03",
          start: "2023/04/19",
          end: "2023/04/19",
          title: "國定假日",
          attendanceTypes: [],
        },
        {
          class: "B_05",
          start: "2023/04/20",
          end: "2023/04/20",
          title: "加班",
          attendanceTypes: [],
        },
        {
          class: "B_08",
          start: "2023/04/21",
          end: "2023/04/21",
          title: "外出",
          attendanceTypes: [],
        },
        {
          class: "B_09",
          start: "2023/04/22",
          end: "2023/04/22",
          title: "出差",
          attendanceTypes: [],
        },
        {
          class: "B_00",
          start: "2023/04/23",
          end: "2023/04/23",
          title: "工作日(排休)",
          attendanceTypes: [],
        },
      ];
    };

    const abnormalData = ref({
      isFormatEarlyLateAlert: JSON.parse(localStorage.getItem("erpUserInfo"))
        .isFormatEarlyLateAlert,
      abnormalValue: "another",
      abnormalSelect: [],
      abnormalSelectEvent: () => {
        storeClock.putClockRemarkParam.remark =
          abnormalData.value.abnormalValue === "another"
            ? ""
            : abnormalData.value.abnormalValue;
      },
    });

    const sort = async (name, event) => {
      document.querySelector("body").classList.add("loading");
      const domClear = () => {
        document.querySelectorAll(".sort").forEach((e) => {
          e.classList.remove("sort_up");
          e.classList.remove("sort_down");
        });
      };

      store.getEmployeeLeaveCountParam.orderBy = name;

      if (event.target.classList.contains("sort_down")) {
        domClear();
        event.target.classList.add("sort_up");
        store.getEmployeeLeaveCountParam.isDesc = true;
      } else if (event.target.classList.contains("sort_up")) {
        domClear();

        store.getEmployeeLeaveCountParam.isDesc = false;
        store.getEmployeeLeaveCountParam.orderBy = "";
      } else {
        domClear();
        event.target.classList.add("sort_down");
        store.getEmployeeLeaveCountParam.isDesc = false;
      }

      await getApiData("leaveCountApi");
      document.querySelector("body").classList.remove("loading");
    };

    return {
      activeView,
      routeLimit_Compensate,
      routeLimit_BusinessTrip,
      routeLimit_Overtime,
      routeLimit_Holiday,
      routeLimit_DayOff,
      store,
      tabSelect,
      dropdownLeaveTypeList,
      pickDate,
      remindLightBoxSwitch,
      employeeWorkhourAttendancData,
      storeClock,
      reason,
      clockRemarkList,
      calendarList,
      abnormalData,
      viewChange,
      format,
      tabChange,
      getApiData,
      formatMonth,
      sendReason,
      dateFactory,
      calendarClickEvent,
      createFakeCalendar,
      sort,
    };
  },
};
</script>

<style lang="scss" scoped>
.cal_box {
  margin: 0 0 3.75rem 0;

  @media screen and (max-width: 1023px) {
    margin: 0 0 2.5rem 0;
  }
}

.vuecal {
  :deep(.vuecal__flex) {
    &::-webkit-scrollbar {
      display: none;
    }
  }

  :deep(.vuecal__title-bar) {
    color: #425474;
    background: #fafafa;
    border-radius: 1rem;
    height: 45px;

    .vuecal__title {
      span {
        font-weight: bolder;
      }
    }
  }

  :deep(.vuecal__cell-content) {
    justify-content: flex-start;
    font-size: 14px;
    padding: 0.25rem 0.5rem;

    .vuecal__cell-date {
      padding: 0 0 0.25rem 0;
      text-align: left;
      font-weight: bolder;
    }
  }

  :deep(.vuecal__heading) {
    height: 45px;
  }

  :deep(.weekday-label) {
    span {
      font-weight: bolder;
    }
  }

  :deep(.vuecal__cell--today) {
    background: rgba(#18bfbf, 0.05);

    .vuecal__cell-date {
      color: #18bfbf;
    }
  }

  :deep(.vuecal__cell--selected) {
    background: none;

    &:before {
      border: 2px solid #18bfbf;
    }
  }

  :deep(.vuecal--month-view) {
    background: #ccc;

    .vuecal__cell-content {
      justify-content: flex-start;
      height: 100%;
      align-items: flex-end;
    }

    .vuecal__cell-date {
      padding: 4px;
    }

    .vuecal__no-event {
      display: none;
    }
  }

  :deep(.vuecal__event) {
    display: none;
  }
}
</style>
