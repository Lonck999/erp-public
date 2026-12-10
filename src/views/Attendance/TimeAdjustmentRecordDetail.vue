<template>
    <div class="content_box">
        <UserInformation />
        <DepartmentSelect :companyId="companyValue" @departmentTree="getDepartmentTreeData" />

        <LightBox :lightBoxSwitch="remindLightBoxSwitch" :small="true">
            <div class="light_remind_text normal">
                <img src="@/assets/img/icon/warning.svg" />
                <p>{{ store.resultErrorMessage }}</p>
            </div>

            <div class="btn_box jcc">
                <RouterLink v-if="routerLink.switch" :to="{ name: routerLink.permission ? 'CompanyList' : 'Index' }"
                    class="btn deep l_size long_size">
                    {{ routerLink.permission ? "前往公司資訊管理" : "返回首頁" }}
                </RouterLink>

                <a v-else href="javascript:;" class="btn deep l_size long_size" @click="remindLightBoxSwitch = false">
                    關閉
                </a>
            </div>
        </LightBox>

        <!-- 錯誤視窗 -->
        <LightBox :lightBoxSwitch="showErrorLightBox" :small="true">
            <div class="light_remind_text normal">
                <img src="@/assets/img/icon/warning.svg" />
                <p>
                    {{ message_error }}
                </p>
            </div>
            <div class="btn_box jcc">
                <a href="javascript:;" class="btn deep l_size long_size"
                    @click="(showErrorLightBox = false), (message_error = '')">
                    關閉
                </a>
            </div>
        </LightBox>

        <p class="out_title">{{ title }}</p>

        <div class="tool_box many_box">
            <div class="search_box">
                <div class="select_box mobile_50">
                    <label class="select_main">
                        <select required v-model="companyValue" @change="companyNameChange" disabled>
                            <template v-for="(item, id) in companySelectData" :key="id">
                                <option :value="item.value">{{ item.text }}</option>
                            </template>
                        </select>
                        <b class="title">公司名稱</b>
                        <ShowSvg name="arrow_b" />
                    </label>
                </div>

                <template v-for="(select, id) in departmentSelectData" :key="id">
                    <div v-if="
                        id === 0 ||
                        (departmentNameSelect[id - 1] && departmentNameSelect[0])
                    " class="select_box mobile_50">
                        <label class="select_main">
                            <select required v-model="departmentNameSelect[id]"
                                @change="departmentEvent(departmentNameSelect[id])" disabled>
                                <option v-if="id === 0" :value="null">全部</option>
                                <option v-else :value="null">無</option>

                                <template v-if="typeof select.length === 'number'">
                                    <template v-for="(dropdownDepartment, optionId) in select" :key="optionId">
                                        <option v-if="
                                            dropdownDepartment.parentId ===
                                            departmentNameSelect[id - 1]
                                        " :value="dropdownDepartment.value">
                                            {{ dropdownDepartment.text }}
                                        </option>
                                    </template>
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

                <div v-show="employeeSelectData.length > 0" class="select_box mobile_50">
                    <label class="select_main">
                        <select required v-model="employeeValue" @change="handleChangeEmployee"
                            :disabled="isReviewViewMode">
                            <template v-for="(item, id) in employeeSelectData" :key="id">
                                <option :value="item.value">
                                    {{ item.text }}
                                </option>
                            </template>
                        </select>
                        <b class="title">員工姓名</b>
                        <ShowSvg name="arrow_b" />
                    </label>
                </div>

                <div class="text_box has_icon date stop_clear">
                    <label class="text_main">
                        <Datepicker v-model="pickDate" class="date_picker_fit" :class="{ haveVal: pickDate }"
                            week-start="0" locale="zh-TW" hideOffsetDates autoApply showNowButton nowButtonLabel="TODAY"
                            :clearable="!isReviewViewMode" :disabled="isReviewViewMode" :enableTimePicker="false"
                            :format="formatMonth" month-picker @update:model-value="search">
                            <template #input-icon>
                                <ShowSvg name="date" />
                            </template>
                        </Datepicker>
                        <b class="title" :class="{ focus: pickDate }">查詢時間</b>
                    </label>
                </div>
            </div>

        </div>

        <div class="table_box scroll rwd_four">
            <table>
                <thead class="freeze">
                    <tr>
                        <th class="sort tc">
                            <span>
                                日期
                                <a href="javascript:;" class="sort" @click="sort('attendanceDate', $event)">
                                    <ShowSvg name="sort" />
                                </a>
                            </span>
                        </th>
                        <th class="tc w_150"></th>
                        <th class="tc"><span>上班</span></th>
                        <th class="tc"><span>下班</span></th>
                        <th class="tc"><span>工時</span></th>
                        <th class="tc w_150"><span>認列上班時間</span></th>
                        <th class="tc w_150"><span>認列下班時間</span></th>
                        <th class="tc"><span>認列工時</span></th>
                    </tr>
                </thead>

                <tbody>
                    <tr v-for="(item, id) in store.resultAllAttendance.infos" :key="id">
                        <td data-name="日期" class="tc keep">
                            {{
                                item.attendanceDate ?
                                    dateFactory.dateFormatWithZero(new Date(item.attendanceDate)) :
                                    "-"
                            }}
                            ({{
                                item.attendanceDate ?
                                    dateFactory.chineseDay(new Date(item.attendanceDate).getDay()) :
                                    "-"
                            }})
                            <p class="d_web_none lh1d3 ml_0d25rem">
                                {{ item.dayTitle ? item.dayTitle : "" }}
                            </p>
                        </td>

                        <td data-name="假日類型" class="tc">
                            {{ item.dayTitle ? ` ${item.dayTitle}` : "" }}
                        </td>

                        <td v-if="item.isFreeClockIn &&
                            item.calendarType === '00' &&
                            !item.isClockAmendIn" data-name="上班" class="tc rwd_half c_main">
                            免打卡
                        </td>
                        <td v-else data-name="上班" class="tc" :class="{
                            c_out: item.partTimeNotClock || (
                                (item.isYetClock &&
                                    !item.isClockAmendIn &&
                                    !item.clockInDate) ||
                                !item.isClockIn),
                            c_main: !item.isYetClock && item.isClockIn,
                        }">
                            <template v-if="item.partTimeNotClock || (
                                item.isYetClock && !item.isClockAmendIn && !item.clockInDate)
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
                                <u v-if="item.earlyRemark" class="show_remark rwd_show">
                                    <ShowSvg name="detail" />
                                    <sub>{{ item.earlyRemark }}</sub>
                                </u>
                            </template>
                        </td>

                        <td v-if="
                            item.isFreeClockOut &&
                            item.calendarType === '00' &&
                            !item.isClockAmendOut
                        " data-name="下班" class="tc rwd_half">
                            免打卡
                        </td>
                        <td v-else data-name="下班" class="tc" :class="{
                            c_out:
                                !item.isClockOut ||
                                (item.clockInDate &&
                                    !item.clockOutDate &&
                                    !item.isClockAmendOut),
                        }">
                            <template v-if="
                                item.clockInDate &&
                                !item.clockOutDate &&
                                !item.isClockAmendOut && !item.partTimeNotClock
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
                                <u v-if="item.lateRemark" class="show_remark rwd_show">
                                    <ShowSvg name="detail" />
                                    <sub>{{ item.lateRemark }}</sub>
                                </u>
                            </template>
                        </td>

                        <td data-name="工時" class="tc">
                            {{ item.workingHours === 0 ? "-" : item.workingHours }}
                        </td>

                        <td data-name="認列上班時間" class="tc">
                            <template v-if="isEditMode && canEdit">
                                <input v-if="item.clockId !== null" v-model="item.recognitionClockInTime" type="text"
                                    class="time_input" inputmode="numeric" maxlength="5" placeholder="00:00"
                                    @input="handleTimeInput(item, 'recognitionClockInTime')"
                                    @blur="handleTimeBlur(item, 'recognitionClockInTime')"
                                    @keydown.enter.prevent="handleTimeBlur(item, 'recognitionClockInTime')" />
                                <span v-else>-</span>
                            </template>
                            <template v-else>
                                <span :class="{ c_red: isReview && item.recognitionClockInDate }">
                                    {{ displayApproveTime(item.recognitionClockInDate, item.clockInDate) }}
                                </span>
                            </template>
                        </td>

                        <td data-name="認列下班時間" class="tc">
                            <template v-if="isEditMode && canEdit">
                                <input v-if="item.clockId !== null" v-model="item.recognitionClockOutTime" type="text"
                                    class="time_input" inputmode="numeric" maxlength="5" placeholder="00:00"
                                    @input="handleTimeInput(item, 'recognitionClockOutTime')"
                                    @blur="handleTimeBlur(item, 'recognitionClockOutTime')"
                                    @keydown.enter.prevent="handleTimeBlur(item, 'recognitionClockOutTime')" />
                                <span v-else>-</span>
                            </template>
                            <template v-else>
                                <span :class="{ c_red: isReview && item.recognitionClockOutDate }">
                                    {{ displayApproveTime(item.recognitionClockOutDate, item.clockOutDate) }}
                                </span>
                            </template>
                        </td>

                        <td data-name="認列工時" class="tc">
                            <span :class="{ c_red: shouldHighlightApproveWorkingHours(item) }">
                                {{ displayApproveWorkingHours(item) }}
                            </span>
                        </td>

                    </tr>

                    <tr>
                        <td data-name="日期" class="tc"></td>
                        <td data-name="假日類型" class="tc"></td>
                        <td data-name="上班" class="tc"></td>
                        <td data-name="下班" class="tc"></td>
                        <td data-name="工時" class="tc"></td>
                        <td data-name="認列上班時間" class="tc"></td>
                        <td data-name="認列下班時間" class="tr">
                            <span class="d_rwd_none">工時合計</span>
                        </td>

                        <td data-name="認列工時" class="tc keep">
                            {{ totalApproveWorkingHours }}
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>

        <div class="content_main mt_0" v-if="isEditMode && isReject">
            <div class="label_form">
                <div class="row_type">
                    <div class="row_title">駁回原因</div>
                    <div class="row_content">
                        <div class="textarea_box full disabledShow">
                            <label>
                                <textarea cols="30" rows="10" :value="store.resultClockRecognition?.rejectRemark || ''"
                                    readonly></textarea>
                            </label>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div class="btn_box jcc">
            <template v-if="isEditMode">
                <button v-if="canSave" type="button"
                    :class="['btn img_w16 l_size use_svg', isSaveDisabled ? 'gray disabledShow' : 'yellow']"
                    @click="handleSave" :disabled="isSaveDisabled">
                    <ShowSvg name="save"></ShowSvg>
                    存檔
                </button>

                <button v-if="canSend" type="button" class="btn yellow img_w16 l_size use_svg" @click="handleSend">
                    <ShowSvg name="send"></ShowSvg>
                    送出申請
                </button>

                <div v-if="isReviewing" class="btn gray l_size disabledShow">
                    審核中
                </div>
            </template>

            <button v-if="isReview" type="button" class="btn gray img_w16 l_size use_svg" @click="goBack">
                <ShowSvg name="back"></ShowSvg>
                返回列表
            </button>

            <Router-link v-else :to="{ name: 'AllAttendance' }" class="btn gray img_w16 l_size use_svg">
                <ShowSvg name="back"></ShowSvg>
                返回列表
            </Router-link>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from "vue";
import { RouterLink, useRoute, useRouter } from "vue-router";
import UserInformation from "@/components/UserInformation.vue";
import ShowSvg from "@/components/ShowSvg.vue";
import DepartmentSelect from "@/components/GetDepartmentData.vue";
import LightBox from "@/components/LightBox.vue";

import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/src/VueDatePicker/style/main.scss";
import { useStoreAttendance } from "@/store/attendance";
import { useStoreDropdowns } from "@/store/dropdowns";
import { useStoreEmployee } from "@/store/employee";
import { dateFactory, routeInfo } from "@/assets/js/common";

const props = defineProps({
    title: String,
    mode: {
        type: String,
        default: "view",
    },
});

const route = useRoute();
const router = useRouter();
const store = useStoreAttendance();
const storeDropdowns = useStoreDropdowns();
const storeEmployee = useStoreEmployee();

// === error lightbox ===
const showErrorLightBox = ref(false);
const message_error = ref("");
const remindLightBoxSwitch = ref(false);
const routerLink = ref({ switch: false, permission: false });

// === 查詢條件 ===
const companySelectData = ref([]);
const departmentSelectData = ref([]);
const employeeSelectData = ref([]);

const companyValue = ref(null);
const departmentValue = ref(null);
const employeeValue = ref(route.params.employeeId ? Number(route.params.employeeId) : null);
const departmentNameSelect = ref([null]);
const pickDate = ref("");

const reviewEmployeeId = computed(() => Number(route.query.employeeId) || null);
const reviewYear = computed(() => Number(route.query.year) || null);
const reviewMonth = computed(() => Number(route.query.month) || null);
const reviewCompanyId = computed(() => Number(route.query.companyId) || null);
const reviewDepartmentId = computed(() => Number(route.query.departmentId) || null);

// === 統計資料 ===
const sumArea = ref({
    workingHours: 0,
    overtime: 0,
    dayOff: 0,
    lateMin: 0,
    earlyMin: 0,
});

const sumShouldWorkingHours = ref(0);

// 認列工時快照
const originalRecognitionMap = ref(new Map());

// === 頁面狀態 ===
const isViewMode = computed(() => props.mode === "view");
// 編輯
const isEditMode = computed(() => props.mode === "edit");
// 從審核進入
const isReview = computed(() => route.params.from === 'review');
// 從審核頁進來變檢視模式
const isReviewViewMode = computed(() => isViewMode.value && isReview.value);

// 是否已有送審單號
const hasWorkflowItem = computed(() => {
    const workflowItemId = store.resultClockRecognition?.workflowItemId;
    return workflowItemId !== null && workflowItemId !== undefined;
});

// 是否已完成簽核
const isConfirmed = computed(() => {
    return store.resultClockRecognition?.isComfirm === true;
});

// 是否審核中
const isReviewing = computed(() => {
    return hasWorkflowItem.value && store.resultClockRecognition?.isComfirm === false;
});

// 是否核准
const isApprove = computed(() => {
    return isConfirmed.value && store.resultClockRecognition?.isApprove === true;
});

// 是否駁回
const isReject = computed(() => {
    return isConfirmed.value && store.resultClockRecognition?.isApprove === false;
});

let erpUserInfo = null;

// 是否為本月
const isCurrentMonth = computed(() => {
    if (!pickDate.value) return false;

    const now = new Date();

    return (
        pickDate.value.year === now.getFullYear() &&
        pickDate.value.month === now.getMonth()
    );
});

// 是否為上個月
const isPreviousMonth = computed(() => {
    if (!pickDate.value) return false;

    const now = new Date();

    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth(); // 0~11

    const targetYear = pickDate.value.year;
    const targetMonth = pickDate.value.month; // 0~11

    let prevYear = currentYear;
    let prevMonth = currentMonth - 1;

    if (prevMonth < 0) {
        prevMonth = 11;
        prevYear -= 1;
    }

    return targetYear === prevYear && targetMonth === prevMonth;
});

// 是否可編輯
const canEdit = computed(() => {
    // 審核中或已核准都不能改
    if (isReviewing.value || isApprove.value) return false;
    // 未送審、已駁回 依月份規則判斷
    return isCurrentMonth.value || isPreviousMonth.value;
});

// 是否有任何一天可以填寫認列工時
// const hasRecognitionEditableRows = computed(() => {
//     return store.resultAllAttendance.infos.some((item) => {
//         return !!item.clockInDate || !!item.clockOutDate;
//     });
// });

// 是否有儲存過(有認列工時)
const hasRecognitionData = computed(() => {
    return store.resultAllAttendance.infos.some((item) => {
        return (
            item.recognitionClockInDate ||
            item.recognitionClockOutDate
        );
    });
});

// 是否有修改
const hasRecognitionChanged = computed(() => {
    return store.resultAllAttendance.infos.some((item) => {
        const original = originalRecognitionMap.value.get(item.clockId);

        if (!original) return false;

        return (
            (original.recognitionClockInDate || null) !== (item.recognitionClockInDate || null) ||
            (original.recognitionClockOutDate || null) !== (item.recognitionClockOutDate || null)
        );
    });
});

// 是否能存檔
const isSaveDisabled = computed(() => {
    if (!canSave.value) return true;
    return !hasRecognitionChanged.value;
});

// 是否可存檔
const canSave = computed(() => {
    if (isReviewing.value || isApprove.value) return false;
    // if (!hasRecognitionEditableRows.value) return false;
    return isCurrentMonth.value || isPreviousMonth.value;
});

// 是否可送出
const canSend = computed(() => {
    if (isReviewing.value || isApprove.value) return false;
    if (!hasRecognitionData.value) return false;
    return isPreviousMonth.value;
});

// 認列總工時計算
const totalApproveWorkingHours = computed(() => {
    let total = 0;

    store.resultAllAttendance.infos.forEach((item) => {
        const val = calcApproveWorkingHours(
            item.recognitionClockInTime,
            item.recognitionClockOutTime
        );

        total += Number(val) > 0 ? Number(val) : item.workingHours;
    });

    return total.toFixed(2);
});

onMounted(async () => {
    document.body.classList.add("loading");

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
        document.body.classList.remove("loading");
        return;
    }

    companySelectData.value = storeDropdowns.resultDropdownCompany.infos;


    if (isReviewViewMode.value) {
        companyValue.value = reviewCompanyId.value || erpUserInfo.companyId;
        departmentValue.value = reviewDepartmentId.value || null;
        employeeValue.value = reviewEmployeeId.value || null;

        // 部門多層選單
        departmentNameSelect.value = [null];

        pickDate.value = {
            year: reviewYear.value || new Date().getFullYear(),
            month: reviewMonth.value ? reviewMonth.value - 1 : new Date().getMonth(),
        };
    } else {
        // === 編輯頁 ===
        companyValue.value = erpUserInfo.companyId;

        pickDate.value = {
            year: new Date().getFullYear(),
            month: new Date().getMonth(),
        };
    }

    storeEmployee.employeeParam.companyId = companyValue.value;
    storeEmployee.employeeParam.departmentId = departmentValue.value;

    const res = await storeDropdowns.getDropdownPartTimeEmployees(companyValue.value);
    employeeSelectData.value = res.infos;

    await search();

    document.body.classList.remove("loading");
});

// 月份顯示格式
const formatMonth = (date) => `${date.year}/${date.month + 1}`;

// 重置統計資料
const resetSumArea = () => {
    sumArea.value = {
        workingHours: 0,
        overtime: 0,
        dayOff: 0,
        lateMin: 0,
        earlyMin: 0,
    };
    sumShouldWorkingHours.value = 0;
};

// 取得部門樹資料
const getDepartmentTreeData = (data) => {
    departmentSelectData.value = data;
    departmentNameSelect.value = [null];

    for (let i = 1; i < data.length; i++) {
        departmentNameSelect.value.push(null);
    }
};

// 切換部門後更新員工清單
const departmentEvent = async (selectId) => {
    let nullSwitch = false;

    for (let i in departmentNameSelect.value) {
        if (nullSwitch) departmentNameSelect.value[i] = null;

        if (parseInt(departmentNameSelect.value[i]) === selectId) {
            nullSwitch = true;
        }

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

// 查詢資料
const search = async () => {
    if (!pickDate.value) {
        store.resultAllAttendance.infos = [];
        return;
    }

    document.body.classList.add("loading");

    resetSumArea();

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

    // 取得認列工時資料
    store.getClockRecognitionParams.employeeId = employeeValue.value;
    store.getClockRecognitionParams.year = pickDate.value.year;
    store.getClockRecognitionParams.month = pickDate.value.month + 1;
    await store.actionGetClockRecognitionAsync();

    // 處理認列資料
    mergeRecognitionData(store.resultClockRecognition);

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

    document.body.classList.remove("loading");
};

// 切換公司後更新員工清單
const companyNameChange = async () => {
    document.body.classList.add("loading");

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

    document.body.classList.remove("loading");
};

const handleChangeEmployee = async () => {
    router.replace({ params: { employeeId: employeeValue.value } });
    await search();
}

// 排序
const sort = async (name, event) => {
    document.body.classList.add("loading");

    const target = event.currentTarget;

    const domClear = () => {
        document.querySelectorAll(".sort").forEach((el) => {
            el.classList.remove("sort_up");
            el.classList.remove("sort_down");
        });
    };

    store.getAllAttendanceParam.orderBy = name;

    if (target.classList.contains("sort_down")) {
        domClear();
        target.classList.add("sort_up");
        store.getAllAttendanceParam.isDesc = true;
    } else if (target.classList.contains("sort_up")) {
        domClear();
        store.getAllAttendanceParam.isDesc = false;
        store.getAllAttendanceParam.orderBy = "";
    } else {
        domClear();
        target.classList.add("sort_down");
        store.getAllAttendanceParam.isDesc = false;
    }

    await search();

    document.body.classList.remove("loading");
};

// === 時間格式處理 ===
// 將 API 的 ISO 時間轉成畫面顯示用 HH:mm
const formatIsoToTime = (value) => {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "";

    const hh = String(date.getHours()).padStart(2, "0");
    const mm = String(date.getMinutes()).padStart(2, "0");

    return `${hh}:${mm}`;
};

// 輸入中處理
const formatTimeInputValue = (value) => {
    return (value || "").replace(/\D/g, "").slice(0, 4);
};

// 失焦後整理成正式 HH:mm，格式不合法就回空字串
const normalizeTimeValue = (value) => {
    if (!value) return "";

    const raw = value.replace(/\D/g, "");

    let hour = "";
    let minute = "";

    if (raw.length === 3) {
        hour = raw.slice(0, 1);
        minute = raw.slice(1);
    } else if (raw.length === 4) {
        hour = raw.slice(0, 2);
        minute = raw.slice(2);
    } else {
        return "";
    }

    const hourNum = Number(hour);
    const minuteNum = Number(minute);

    if (
        Number.isNaN(hourNum) ||
        Number.isNaN(minuteNum) ||
        hourNum < 0 ||
        hourNum > 23 ||
        minuteNum < 0 ||
        minuteNum > 59
    ) {
        return "";
    }

    return `${String(hourNum).padStart(2, "0")}:${String(minuteNum).padStart(2, "0")}`;
};

// 將日期 + HH:mm 組成 API 要的 ISO 格式
const combineDateAndTime = (dateStr, timeStr) => {
    if (!dateStr || !timeStr) return null;

    const datePart = dateStr.split("T")[0];
    return `${datePart}T${timeStr}:00`;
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

/* 合併原始出勤資料與認列資料
recognitionClockInDate / recognitionClockOutDate 保留 API 完整格式
recognitionClockInTime / recognitionClockOutTime 提供畫面輸入顯示
*/
const mergeRecognitionData = (recognitions) => {
    const recognitionMap = new Map(
        (recognitions?.clockRecognitions || []).map((item) => [item.clockId, item])
    );

    store.resultAllAttendance.infos = store.resultAllAttendance.infos.map((item) => {
        const recognitionItem = recognitionMap.get(item.clockId);

        return {
            ...item,
            recognitionClockInDate: recognitionItem?.recognitionClockInDate || null,
            recognitionClockOutDate: recognitionItem?.recognitionClockOutDate || null,
            recognitionClockInTime: formatIsoToTime(recognitionItem?.recognitionClockInDate),
            recognitionClockOutTime: formatIsoToTime(recognitionItem?.recognitionClockOutDate),
        };
    });

    // 將整理好的資料加入快照
    originalRecognitionMap.value = new Map(
        store.resultAllAttendance.infos.map((item) => [
            item.clockId,
            {
                recognitionClockInDate: item.recognitionClockInDate || null,
                recognitionClockOutDate: item.recognitionClockOutDate || null,
            },
        ])
    );
};

// 認列時間輸入中處理
const handleTimeInput = (item, field) => {
    item[field] = formatTimeInputValue(item[field]);
};

/* 認列時間失焦後處理
整理格式成 HH:mm
驗證下班不能小於上班
同步更新 API 要送出的 ISO 欄位
*/
const handleTimeBlur = (item, field) => {
    item[field] = normalizeTimeValue(item[field]);

    const start = timeToMinutes(item.recognitionClockInTime);
    const end = timeToMinutes(item.recognitionClockOutTime);

    if (start !== null && end !== null && end <= start) {
        if (field === "recognitionClockOutTime") {
            item.recognitionClockOutTime = "";
            item.recognitionClockOutDate = null;
        } else {
            item.recognitionClockInTime = "";
            item.recognitionClockInDate = null;
        }

        message_error.value = "認列下班時間不能小於認列上班時間";
        showErrorLightBox.value = true;
        return;
    }

    item.recognitionClockInDate = item.recognitionClockInTime
        ? combineDateAndTime(item.attendanceDate, item.recognitionClockInTime)
        : null;

    item.recognitionClockOutDate = item.recognitionClockOutTime
        ? combineDateAndTime(item.attendanceDate, item.recognitionClockOutTime)
        : null;
};

// 依認列上下班時間計算認列工時
const calcApproveWorkingHours = (startTime, endTime) => {
    const startMinutes = timeToMinutes(startTime);
    const endMinutes = timeToMinutes(endTime);

    if (startMinutes === null || endMinutes === null) return "0";

    return ((endMinutes - startMinutes) / 60).toFixed(2);
};

// 顯示認列時間
const displayApproveTime = (approveDate, originalTime) => {
    // 沒有上下班時間顯示 "-"
    if (!originalTime) return "-";
    // 有上下時間但沒認列資料顯示 "-"
    if (!approveDate) return "-";
    return formatIsoToTime(approveDate);
};

// 顯示認列工時
const displayApproveWorkingHours = (item) => {
    const hours = calcApproveWorkingHours(
        item.recognitionClockInTime,
        item.recognitionClockOutTime
    );

    return hours === "0" || hours === "0.00" ? "-" : hours;
};

// 審核頁是否標紅認列工時
const shouldHighlightApproveWorkingHours = (item) => {
    const hours = calcApproveWorkingHours(
        item.recognitionClockInTime,
        item.recognitionClockOutTime
    );

    return isReview.value && hours !== "0" && hours !== "0.00";
};

// 儲存認列時間
const handleSave = async () => {
    if (isSaveDisabled.value) return;

    store.putClockRecognitionParams.employeeId = employeeValue.value;
    store.putClockRecognitionParams.clockRecognitions = store.resultAllAttendance.infos
        .filter((item) => item.recognitionClockInDate || item.recognitionClockOutDate)
        .map((item) => {
            return {
                clockId: item.clockId,
                recognitionClockInDate: item.recognitionClockInDate,
                recognitionClockOutDate: item.recognitionClockOutDate,
            };
        });

    const res = await store.actionPutClockRecognitionAsync();

    if (!res.data.status) {
        message_error.value = res.data.errorMessage;
        showErrorLightBox.value = true;
    }

    await search();
};

// 送出申請
const handleSend = async () => {
    store.postClockRecognitionWorkflowParam.employeeId = employeeValue.value;
    store.postClockRecognitionWorkflowParam.year = pickDate.value.year;
    store.postClockRecognitionWorkflowParam.month = pickDate.value.month + 1;

    const res = await store.actionPostClockRecognitionWorkflowAsync();

    if (!res.data.status) {
        message_error.value = res.data.errorMessage;
        showErrorLightBox.value = true;
    }

    await search();
}

// 回審核列表頁
const goBack = () => {
    router.back() // 或 router.go(-1)
}
</script>
