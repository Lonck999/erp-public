<template>
  <div class="content_box">
    <UserInformation />
    <DepartmentSelect :companyId="companyValue" @departmentTree="getDepartmentTreeData" />
    <LightBox :lightBoxSwitch="remindLightBoxSwitch" :small="true">
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/warning.svg" />
        <p>
          {{ store.resultErrorMessage }}
        </p>
      </div>
      <div class="btn_box jcc">
        <Router-link v-if="routerLink.switch" :to="{ name: routerLink.permission ? 'CompanyList' : 'Index' }"
          class="btn deep l_size long_size">
          {{ routerLink.permission ? "前往公司資訊管理" : "返回首頁" }}
        </Router-link>
        <a v-else href="javascript:;" class="btn deep l_size long_size" @click="remindLightBoxSwitch = false">
          關閉
        </a>
      </div>
    </LightBox>
    <p class="out_title">{{ props.title }}</p>
    <div class="tool_box many_box">
      <div class="search_box">
        <div class="select_box mobile_50">
          <label class="select_main">
            <select required v-model="companyValue" @change="companyNameChange">
              <!-- <option value="" disabled>公司名稱</option> -->
              <template v-for="(item, id) in companySelectData" :key="id">
                <option :value="item.value">{{ item.text }}</option>
              </template>
            </select>
            <b class="title">公司名稱</b>
            <ShowSvg name="arrow_b"></ShowSvg>
          </label>
        </div>
        <template v-for="(select, id) in departmentSelectData" :key="id">
          <div class="select_box mobile_50" v-if="
            id === 0 ||
            (departmentNameSelect[id - 1] && departmentNameSelect[0])
          ">
            <label class="select_main">
              <select required v-model="departmentNameSelect[id]" @change="departmentEvent(departmentNameSelect[id])">
                <!-- <option value="" disabled>部門</option> -->
                <option :value="null" v-if="id === 0">全部</option>
                <option :value="null" v-else>無</option>
                <template v-if="typeof select.length === 'number'" v-for="(dropdownDepartment, optionId) in select"
                  :key="id">
                  <option :value="dropdownDepartment.value" v-if="
                    dropdownDepartment.parentId ===
                    departmentNameSelect[id - 1]
                  ">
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
        <div class="select_box mobile_50" v-show="employeeSelectData.length > 0">
          <label class="select_main">
            <select required @change="search" v-model="employeeValue">
              <!-- <option value="" disabled>員工姓名</option> -->
              <!-- <option :value="null">無</option> -->
              <template v-for="(item, id) in employeeSelectData" :key="id">
                <option :value="item.employeeId" v-if="item.status">
                  {{ item.employeeName }}
                </option>
              </template>
            </select>
            <b class="title">員工姓名</b>
            <ShowSvg name="arrow_b"></ShowSvg>
          </label>
        </div>
        <div class="text_box has_icon date stop_clear">
          <label class="text_main">
            <Datepicker class="date_picker_fit" :class="{ haveVal: pickDate }" week-start="0" locale="zh-TW"
              hideOffsetDates autoApply showNowButton nowButtonLabel="TODAY" :clearable="true" :enableTimePicker="false"
              :format="formatMonth" v-model="pickDate" month-picker @update:model-value="search">
              <template #input-icon>
                <ShowSvg name="date" />
              </template>
            </Datepicker>
            <b class="title" :class="{ focus: pickDate }">查詢時間</b>
          </label>
        </div>
      </div>
      <div class="btn_box listUse" v-if="routeLimitAllAttendance?.isExport">

        <template v-if="isPartTime">
          <Router-link v-if="!erpUserInfo.canReadRecognition"
            :to="{ name: 'TimeAdjustmentRecordEdit', params: { employeeId: employeeValue } }" class="btn yellow">
            調整工時紀錄
          </Router-link>

          <Router-link v-else :to="{
            name: 'TimeAdjustmentRecordView',
            params: {
              from: 'review',
            },
            query: {
              employeeId: employeeValue,
              year: pickDate.year,
              month: pickDate.month + 1,
              companyId: companyValue,
            },
          }" class="btn yellow">
            調整工時紀錄
          </Router-link>
        </template>

        <a href="javascript:;" class="btn green" @click="exportEvent">
          <ShowSvg name="export" />
          匯出
        </a>
      </div>
    </div>

    <div class="table_box scroll rwd_four">
      <table>
        <thead class="freeze">
          <tr>
            <th class="sort tc w_175">
              <span>日期<a href="javascript:;" class="sort" @click="sort('attendanceDate', $event)">
                  <ShowSvg name="sort"></ShowSvg>
                </a></span>
            </th>
            <th class="tc w_80 d_rwd_none"></th>
            <th class="tc w_80">
              <span>上班</span>
            </th>
            <th class="tc w_80">
              <span>下班</span>
            </th>
            <th class="tc w_100">
              <span>工時</span>
            </th>
            <th class="tc w_80">
              <span>加班</span>
            </th>
            <th class="tc w_80">
              <span>外出</span>
            </th>
            <th class="w_150 tc">
              <span>假別</span>
            </th>
            <th class="tc w_80">
              <span>請假</span>
            </th>
            <th class="tc w_80">
              <span>遲到(分鐘)</span>
            </th>
            <th class="tc w_80">
              <span>早退(分鐘)</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, id) in store.resultAllAttendance.infos" :key="id">
            <td data-name="日期" class="tc keep">
              {{
                item.attendanceDate
                  ? dateFactory.dateFormatWithZero(
                    new Date(item.attendanceDate)
                  )
                  : "-"
              }}
              ({{
                item.attendanceDate
                  ? dateFactory.chineseDay(
                    new Date(item.attendanceDate).getDay()
                  )
                  : "-"
              }})
              <p class="d_web_none lh1d3 ml_0d25rem">
                {{ item.dayTitle ? item.dayTitle : "" }}
              </p>
            </td>
            <td data-name="假日類型" class="tc d_rwd_none">
              {{ item.dayTitle ? ` ${item.dayTitle}` : "" }}
            </td>
            <td v-if="item.isFreeClockIn && item.calendarType === '00' && !item.isClockAmendIn" data-name="上班"
              class="tc rwd_half c_main">
              免打卡
            </td>
            <td v-else data-name="上班" class="tc rwd_half" :class="{
              c_out: (item.isYetClock && !item.isClockAmendIn && !item.clockInDate) || !item.isClockIn,
              c_main: !item.isYetClock && item.isClockIn,
            }">
              <template v-if="
                item.isYetClock && !item.isClockAmendIn && !item.clockInDate
              ">
                缺卡
              </template>
              <template v-else>
                {{
                  !item.clockInDate
                    ? "-"
                    : dateFactory.timeFormatWithZeroDeleteSec(
                      new Date(item.clockInDate)
                    )
                }}
                {{ item.isClockAmendIn ? "(補)" : "" }}
                <u class="show_remark rwd_show" v-if="item.earlyRemark">
                  <ShowSvg name="detail" />
                  <sub>
                    {{ item.earlyRemark }}
                  </sub>
                </u>
              </template>
            </td>
            <td v-if="item.isFreeClockOut && item.calendarType === '00' && !item.isClockAmendOut" data-name="下班"
              class="tc rwd_half">
              免打卡
            </td>
            <td v-else data-name="下班" class="tc rwd_half" :class="{
              c_out:
                !item.isClockOut ||
                (item.clockInDate &&
                  !item.clockOutDate &&
                  !item.isClockAmendOut),
            }">
              <template v-if="
                item.clockInDate &&
                !item.clockOutDate &&
                !item.isClockAmendOut
              ">
                未打卡
              </template>
              <template v-else>
                {{
                  !item.clockOutDate
                    ? "-"
                    : dateFactory.timeFormatWithZeroDeleteSec(
                      new Date(item.clockOutDate)
                    )
                }}
                {{ item.isClockAmendOut ? "(補)" : "" }}
                <u class="show_remark rwd_show" v-if="item.lateRemark">
                  <ShowSvg name="detail" />
                  <sub>
                    {{ item.lateRemark }}
                  </sub>
                </u>
              </template>
              <!-- <p class="tc" v-else>-</p> -->
            </td>
            <td data-name="工時" class="tc rwd_half">
              {{ item.workingHours === 0 ? "-" : item.workingHours }}
            </td>
            <td data-name="加班" class="tc c_main rwd_half">
              {{item.attendanceTypes?.find(type => type.attendanceKind === '05')?.typeHour || '-'}}
            </td>
            <td data-name="外出" class="tc c_main rwd_half">
              <template v-for="(itemWH, idWH) in item.attendanceTypes" :key="idWH">
                <template v-if="itemWH.attendanceKind === '08'">
                  <Router-link :to="{
                    name: 'BusinessTripView',
                    params: {
                      itemId: itemWH.itemId,
                    },
                  }" target="_blank" v-if="routeLimit?.isRead">
                    <ShowSvg name="preview"></ShowSvg>
                  </Router-link>
                  <a href="javascript:;" v-else @click="showLimitRemind">
                    <ShowSvg name="preview"></ShowSvg>
                  </a>
                </template>
                <p class="tc" v-if="
                  !item?.attendanceTypes?.find(
                    (item) => item.attendanceKind === '08'
                  )
                ">
                  -
                </p>
              </template>
              <p class="tc" v-if="item.attendanceTypes?.length === 0">-</p>
            </td>
            <td data-name="假別" class="tc rwd_half">
              <template v-for="(itemWH, idWH) in item.attendanceTypes" :key="idWH">
                <p v-if="itemWH.attendanceKind === '07'">{{ itemWH.typeName }}</p>
              </template>
              <p v-if="!item.attendanceTypes?.find(item => item.attendanceKind === '07')">-</p>
            </td>
            <td data-name="請假" class="tc rwd_half">
              <template v-for="(itemWH, idWH) in item.attendanceTypes" :key="idWH">
                <p v-if="itemWH.attendanceKind === '07'">
                  {{ itemWH.typeHour }}
                </p>
              </template>
              <p v-if="!item.attendanceTypes?.find(item => item.attendanceKind === '07')">-</p>
            </td>
            <td data-name="遲到(分鐘)" class="tc rwd_half">
              {{
                item.lateMin === 0 || !item.lateMin
                  ? "-"
                  : item.lateMin.toString().split(".")[0]
              }}
            </td>
            <td data-name="早退(分鐘)" class="tc">
              {{
                item.earlyMin === 0 || !item.earlyMin
                  ? "-"
                  : item.earlyMin.toString().split(".")[0]
              }}
            </td>
          </tr>
          <tr>
            <td data-name="日期" class="tc d_rwd_none"></td>
            <td data-name="假日類型" class="tc d_rwd_none"></td>
            <td data-name="上班" class="tc d_rwd_none"></td>
            <td data-name="合計" class="tc keep bdt_rwd_none">
              <span class="d_rwd_none">合計</span>
            </td>
            <td data-name="工時" class="tc keep" :class="{
              c_out: sumShouldWorkingHours > sumArea.workingHours,
              c_main: sumShouldWorkingHours <= sumArea.workingHours,
            }">
              {{ sumArea.workingHours }}
              <span> ({{ sumShouldWorkingHours }}) </span>
            </td>
            <td data-name="加班" class="tc c_main rwd_half">
              {{ sumArea.overtime }}
            </td>
            <td data-name="外出" class="tc d_rwd_none"></td>
            <td data-name="假別" class="d_rwd_none"></td>
            <td data-name="請假" class="tc rwd_half">{{ sumArea.dayOff }}</td>
            <td data-name="遲到(分鐘)" class="tc rwd_half">
              {{
                sumArea.lateMin === 0 || !sumArea.lateMin
                  ? 0
                  : sumArea.lateMin.toString().split(".")[0]
              }}
            </td>
            <td data-name="早退(分鐘)" class="tc rwd_half">
              {{
                sumArea.earlyMin === 0 || !sumArea.earlyMin
                  ? 0
                  : sumArea.earlyMin.toString().split(".")[0]
              }}
            </td>
          </tr>
          <!-- 認列總工時 -->
          <tr v-if="isPartTime">
            <td data-name="日期" class="tc d_rwd_none"></td>
            <td data-name="假日類型" class="tc d_rwd_none"></td>
            <td data-name="上班" class="tc d_rwd_none"></td>
            <td data-name="合計" class="tc keep bdt_rwd_none">
              <span class="d_rwd_none">認列合計</span>
            </td>
            <td data-name="工時" class="tc keep c_out"> {{ totalApproveWorkingHours }} </td>
            <td data-name="加班" class="tc c_main rwd_half"></td>
            <td data-name="外出" class="tc d_rwd_none"></td>
            <td data-name="假別" class="d_rwd_none"></td>
            <td data-name="請假" class="tc rwd_half"></td>
            <td data-name="遲到(分鐘)" class="tc rwd_half"></td>
            <td data-name="早退(分鐘)" class="tc rwd_half"></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import UserInformation from "@/components/UserInformation.vue";
import ShowSvg from "@/components/ShowSvg.vue";
import DepartmentSelect from "@/components/GetDepartmentData.vue";
import LightBox from "@/components/LightBox.vue";
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/src/VueDatePicker/style/main.scss";
import { useStoreAttendance } from "@/store/attendance";
import { useStoreDropdowns } from "@/store/dropdowns";
import { useStoreEmployee } from "@/store/employee";
import { dateFactory, routeInfo, getFile } from "@/assets/js/common";

const props = defineProps({
  title: String,
});

const routerLink = ref({ switch: false, permission: false });
const store = useStoreAttendance();
const storeDropdowns = useStoreDropdowns();
const storeEmployee = useStoreEmployee();
const companySelectData = ref([]);
const departmentSelectData = ref([]);
const employeeSelectData = ref([]);
const companyValue = ref(null);
const departmentValue = ref(null);
const employeeValue = ref(null);
const departmentNameSelect = ref([null]);
const pickDate = ref("");
const remindLightBoxSwitch = ref(false);
const CN_Day = ["日", "一", "二", "三", "四", "五", "六"];
const sumArea = ref({
  workingHours: 0,
  overtime: 0,
  dayOff: 0,
  lateMin: 0,
  earlyMin: 0,
});
const sumShouldWorkingHours = ref(0);
const routeLimit = computed(() =>
  routeInfo.value.find((item) => item.menuName === "BusinessTripList")
);
const routeLimitAllAttendance = computed(() =>
  routeInfo.value.find((item) => item.menuName === "AllAttendance")
);
let erpUserInfo = null;

const isPartTime = ref(false);

// 認列工時資料
const recognitionMap = ref(new Map());

// 認列總工時計算
const totalApproveWorkingHours = computed(() => {
  let total = 0;

  store.resultAllAttendance.infos.forEach((item) => {
    const recognitionItem = recognitionMap.value.get(item.clockId);

    const recognitionClockInTime = formatIsoToTime(
      recognitionItem?.recognitionClockInDate
    );
    const recognitionClockOutTime = formatIsoToTime(
      recognitionItem?.recognitionClockOutDate
    );

    const val = calcApproveWorkingHours(
      recognitionClockInTime,
      recognitionClockOutTime
    );

    total += Number(val) > 0 ? Number(val) : item.workingHours;
  });

  return total.toFixed(2);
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
    employeeValue.value = employeeSelectData.value[0].employeeId;
    await search();
  }
};

const formatMonth = (date) => `${date.year}/${date.month + 1}`;
const attendanceDateFormat = (date) =>
  `${date.split("T")[0]} 週${CN_Day[new Date(date).getDay()]}`;
// document.querySelector("td").offsetWidth
const search = async () => {
  document.querySelector("body").classList.add("loading");
  sumArea.value = {
    workingHours: 0,
    overtime: 0,
    dayOff: 0,
    lateMin: 0,
    earlyMin: 0,
  };
  sumShouldWorkingHours.value = 0;
  store.getAllAttendanceParam.departmentId = departmentValue.value;
  store.getAllAttendanceParam.companyId = companyValue.value;
  store.getAllAttendanceParam.employeeId = employeeValue.value;
  store.getAllAttendanceParam.searchYear = pickDate.value.year;
  store.getAllAttendanceParam.searchMonth = pickDate.value.month + 1;

  await store.actionGetAllAttendanceAsync();


  if (store.resultErrorMessage !== "") {
    remindLightBoxSwitch.value = true;
    document.body.classList.remove("loading");
    return;
  }

  // 確認權限
  store.getCheckPermissionParams.employeeId = employeeValue.value;
  const res = await store.actionGetCheckPermissionAsync();
  isPartTime.value = res.data.info;

  if (isPartTime.value) {
    // 取得認列工時資料
    store.getClockRecognitionParams.employeeId = employeeValue.value;
    store.getClockRecognitionParams.year = pickDate.value.year;
    store.getClockRecognitionParams.month = pickDate.value.month + 1;
    await store.actionGetClockRecognitionAsync();

    recognitionMap.value = new Map(
      (store.resultClockRecognition?.clockRecognitions || []).map((item) => [
        item.clockId,
        item,
      ])
    );
  } else {
    recognitionMap.value = new Map();
  }

  store.resultAllAttendance.infos.forEach((item) => {
    sumShouldWorkingHours.value += item.shouldWorkingHours;

    if (item.attendanceTypes.length > 0) {
      item.attendanceTypes.forEach((types) => {
        if (types.attendanceKind === "07") {
          sumArea.value.dayOff += types.typeHour;
        } else if (types.attendanceKind === "05") {
          sumArea.value.overtime += types.typeHour;
        }
      });
    }

    sumArea.value.workingHours = Number(
      (sumArea.value.workingHours + item.workingHours).toFixed(2)
    );
    sumArea.value.lateMin += item.lateMin ? parseInt(item.lateMin) : 0;
    sumArea.value.earlyMin += item.earlyMin ? parseInt(item.earlyMin) : 0;
  });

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
    employeeValue.value = employeeSelectData.value[0].employeeId;
    departmentValue.value = null;
    await search();
  }
};

const showLimitRemind = () => {
  store.resultErrorMessage = "無檢視外出權限";
  routerLink.value.switch = false;
  remindLightBoxSwitch.value = true;
};

const exportEvent = async () => {
  document.querySelector("body").classList.add("loading");
  await store.actionGetAllAttendanceReportAsync();
  const url = getFile(
    "data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64," +
    store.resultAllAttendanceReport
  );
  let link = document.createElement("a");
  link.style.display = "none";
  link.href = url;
  link.setAttribute("download", "匯出出勤資料.xlsx");
  document.body.appendChild(link);
  link.click();
  document.querySelector("body").classList.remove("loading");
};

const sort = async (name, event) => {
  document.querySelector("body").classList.add("loading");
  const domClear = () => {
    document.querySelectorAll(".sort").forEach((e) => {
      e.classList.remove("sort_up");
      e.classList.remove("sort_down");
    });
  };

  store.getAllAttendanceParam.orderBy = name;

  if (event.target.classList.contains("sort_down")) {
    domClear();
    event.target.classList.add("sort_up");
    store.getAllAttendanceParam.isDesc = true;
  } else if (event.target.classList.contains("sort_up")) {
    domClear();

    store.getAllAttendanceParam.isDesc = false;
    store.getAllAttendanceParam.orderBy = "";
  } else {
    domClear();
    event.target.classList.add("sort_down");
    store.getAllAttendanceParam.isDesc = false;
  }

  await search();
  document.querySelector("body").classList.remove("loading");
};

// 依認列上下班時間計算認列工時
const calcApproveWorkingHours = (startTime, endTime) => {
  const startMinutes = timeToMinutes(startTime);
  const endMinutes = timeToMinutes(endTime);

  if (startMinutes === null || endMinutes === null) return "0";

  return ((endMinutes - startMinutes) / 60).toFixed(2);
};

// 將 API 的 ISO 時間轉成畫面顯示用 HH:mm
const formatIsoToTime = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");

  return `${hh}:${mm}`;
};

// HH:mm 轉分鐘，方便比較大小與計算工時
const timeToMinutes = (time) => {
  if (!time || !time.includes(":")) return null;

  const [hour, minute] = time.split(":").map(Number);

  if (
    Number.isNaN(hour) ||
    Number.isNaN(minute) ||
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59
  ) {
    return null;
  }

  return hour * 60 + minute;
};

</script>
