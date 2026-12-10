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
        <a
          href="javascript:;"
          class="btn deep l_size long_size"
          @click="remindLightBoxSwitch = false"
        >
          關閉
        </a>
      </div>
    </LightBox>
    <p class="out_title">給假管理</p>
    <div class="table_box mb_3d75rem mb_rwd_2d5rem">
      <table>
        <thead>
          <tr>
            <th>
              <span> 所屬公司 </span>
            </th>
            <th>
              <span> 部門 </span>
            </th>
            <th>
              <span> 權限群組 </span>
            </th>
            <th>
              <span> 到職日 </span>
            </th>
            <th>
              <span> 員編 </span>
            </th>
            <th>
              <span> 姓名 </span>
            </th>
            <th>
              <span> 特休請領制度 </span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td data-name="所屬公司" class="keep">
              {{ showEmployeeData?.companyName }}
            </td>
            <td data-name="部門">
              {{ showEmployeeData?.departmentName }}
            </td>
            <td data-name="權限群組">
              {{ showEmployeeData?.permissionName }}
            </td>
            <td data-name="到職日">
              {{
                showEmployeeData?.startDate
                  ? dateFactory.dateFormatWithZero(
                      new Date(showEmployeeData.startDate)
                    )
                  : ""
              }}
            </td>
            <td data-name="員編">
              {{ showEmployeeData?.employeeCode }}
            </td>
            <td data-name="姓名" class="keep">
              {{ showEmployeeData?.employeeName }}
            </td>
            <td data-name="特休請領制度">
              {{ computeLeaveTypeVal }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <p class="out_title">{{ title }}</p>
    <Form
      id="leaveForm"
      name="leaveForm"
      @submit="onSubmit"
      :validation-schema="schema"
      v-slot="{ errors }"
    >
      <div class="content_main mt_0">
        <div class="label_form">
          <div class="row_type">
            <div class="row_title d_rwd_none">假別</div>
            <div class="row_content">
              <div class="select_box" :class="{ type_red: errors.leaveType }">
                <label class="select_main">
                  <Field
                    required
                    v-model="store.employeeLeaveData.companyLeaveHistoryId"
                    name="leaveType"
                    as="select"
                    @change="checkLeaveType"
                  >
                    <option value="" selected disabled>請選擇</option>
                    <template
                      v-for="(item, id) in dropdownLeaveTypeList"
                      :key="id"
                    >
                      <option
                        :value="item.companyLeaveHistoryId"
                        :data-type="item.leaveType"
                      >
                        {{ item.leaveName }}
                      </option>
                    </template>
                  </Field>
                  <b class="title">*假別</b>
                  <showSvg name="arrow_b"></showSvg>
                </label>
                <span v-show="errors.leaveType" class="remind_text">
                  {{ errors.leaveType }}
                </span>
              </div>
            </div>
          </div>
          <div class="row_type" v-show="resultLeaveType === '04'">
            <div class="row_title d_rwd_none">等親關係</div>
            <div class="row_content">
              <div
                class="select_box"
                :class="{ type_red: errors.companyOptionDetailsId }"
              >
                <label class="select_main">
                  <Field
                    required
                    v-model="store.employeeLeaveData.companyOptionDetailsId"
                    name="companyOptionDetailsId"
                    as="select"
                  >
                    <option value="" selected disabled>請選擇</option>
                    <template
                      v-for="(item, id) in dropdownCompanyOptionList"
                      :key="id"
                    >
                      <option :value="item.companyOptionDetailId">
                        {{ item.optionText }}
                      </option>
                    </template>
                  </Field>
                  <b class="title">*等親關係</b>
                  <showSvg name="arrow_b"></showSvg>
                </label>
                <span
                  v-show="errors.companyOptionDetailsId"
                  class="remind_text"
                >
                  {{ errors.companyOptionDetailsId }}
                </span>
              </div>
            </div>
          </div>
          <div class="row_type" v-show="resultLeaveType === '10'">
            <div class="row_title d_rwd_none">產假-時數上限</div>
            <div class="row_content">
              <div
                class="select_box"
                :class="{ type_red: errors.companyOptionDetailsId }"
              >
                <label class="select_main">
                  <Field
                    required
                    v-model="store.employeeLeaveData.companyOptionDetailsId"
                    name="companyOptionDetailsId"
                    as="select"
                  >
                    <option value="" selected disabled>請選擇</option>
                    <template
                      v-for="(item, id) in dropdownMaternityLeave"
                      :key="id"
                    >
                      <option :value="item.companyOptionDetailId">
                        {{ item.optionText }}
                      </option>
                    </template>
                  </Field>
                  <b class="title">*產假-時數上限</b>
                  <showSvg name="arrow_b"></showSvg>
                </label>
                <span
                  v-show="errors.companyOptionDetailsId"
                  class="remind_text"
                >
                  {{ errors.companyOptionDetailsId }}
                </span>
              </div>
            </div>
          </div>
          <div class="row_type">
            <div class="row_title d_rwd_none">發生日期</div>
            <div class="row_content">
              <div
                class="text_box has_icon date"
                :class="{ type_red: errors.eventDate }"
              >
                <label class="text_main">
                  <Field
                    type="date"
                    v-slot="{ field }"
                    name="eventDate"
                    v-model="store.employeeLeaveData.eventDate"
                  >
                    <Datepicker
                      class="date_picker_fit"
                      :class="{ haveVal: store.employeeLeaveData.eventDate }"
                      week-start="0"
                      locale="zh-TW"
                      hideOffsetDates
                      autoApply
                      showNowButton
                      nowButtonLabel="TODAY"
                      :clearable="true"
                      :enableTimePicker="false"
                      :format="format"
                      v-model="store.employeeLeaveData.eventDate"
                      v-bind="field"
                    >
                      <template #input-icon>
                        <showSvg name="date"></showSvg>
                      </template>
                    </Datepicker>
                  </Field>
                  <b
                    class="title"
                    :class="{ focus: store.employeeLeaveData.eventDate }"
                    >發生日期</b
                  >
                </label>
                <span class="remind_text" v-show="errors.eventDate">
                  {{ errors.eventDate }}
                </span>
              </div>
            </div>
          </div>
          <!-- <div class="row_type">
            <div class="row_title">給假時數</div>
            <div class="row_content c3">
              <HourPicker class="full" name="給假時數" :value="store.employeeLeaveData.leaveHour">
                <a href="javascript:;" class="plus" @mousedown="mouseEvent('down', 'plus')"
                  @mouseup="mouseEvent('up', 'plus')" @mouseleave="mouseEvent('up', 'plus')">
                  <showSvg name="plus"></showSvg>
                </a>
                <a href="javascript:;" class="minus" @mousedown="mouseEvent('down', 'minus')"
                  @mouseup="mouseEvent('up', 'minus')" @mouseleave="mouseEvent('up', 'minus')">
                  <showSvg name="minus"></showSvg>
                </a>
              </HourPicker>
            </div>
          </div> -->
          <div class="row_type">
            <div class="row_title d_rwd_none">給假時數</div>
            <div class="row_content c3">
              <div class="text_box" :class="{ type_red: errors.leaveHour }">
                <label class="text_main">
                  <Field
                    name="leaveHour"
                    type="number"
                    required
                    v-model.number="store.employeeLeaveData.leaveHour"
                  />
                  <b class="title">給假時數</b>
                </label>
                <span v-show="errors.leaveHour" class="remind_text">
                  {{ errors.leaveHour }}
                </span>
              </div>
            </div>
          </div>
          <div class="row_type">
            <div class="row_title d_rwd_none">有效開始時間</div>
            <div class="row_content">
              <div
                class="text_box has_icon date"
                :class="{ type_red: errors.leaveStartDate }"
              >
                <label class="text_main">
                  <Field
                    type="date"
                    v-slot="{ field }"
                    name="leaveStartDate"
                    v-model="store.employeeLeaveData.leaveStartDate"
                  >
                    <Datepicker
                      class="date_picker_fit"
                      :class="{
                        haveVal: store.employeeLeaveData.leaveStartDate,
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
                      v-model="store.employeeLeaveData.leaveStartDate"
                      v-bind="field"
                      @update:model-value="checkTime"
                    >
                      <template #input-icon>
                        <showSvg name="date"></showSvg>
                      </template>
                    </Datepicker>
                  </Field>
                  <b
                    class="title"
                    :class="{ focus: store.employeeLeaveData.leaveStartDate }"
                    >有效開始時間</b
                  >
                </label>
                <span class="remind_text" v-show="errors.leaveStartDate">
                  {{ errors.leaveStartDate }}
                </span>
              </div>
            </div>
          </div>
          <div class="row_type">
            <div class="row_title d_rwd_none">有效結束時間</div>
            <div class="row_content">
              <div
                class="text_box has_icon date"
                :class="{ type_red: errors.leaveEndDate }"
              >
                <label class="text_main">
                  <Field
                    type="date"
                    v-slot="{ field }"
                    name="leaveEndDate"
                    v-model="store.employeeLeaveData.leaveEndDate"
                  >
                    <Datepicker
                      class="date_picker_fit"
                      :class="{ haveVal: store.employeeLeaveData.leaveEndDate }"
                      week-start="0"
                      locale="zh-TW"
                      hideOffsetDates
                      autoApply
                      showNowButton
                      nowButtonLabel="TODAY"
                      :clearable="true"
                      :enableTimePicker="false"
                      :format="format"
                      v-model="store.employeeLeaveData.leaveEndDate"
                      v-bind="field"
                      :minDate="store.employeeLeaveData.leaveStartDate"
                      @update:model-value="checkTime"
                    >
                      <template #input-icon>
                        <showSvg name="date"></showSvg>
                      </template>
                    </Datepicker>
                    <b
                      class="title"
                      :class="{ focus: store.employeeLeaveData.leaveEndDate }"
                      >有效結束時間</b
                    >
                  </Field>
                </label>
                <span class="remind_text" v-show="errors.leaveEndDate">
                  {{ errors.leaveEndDate }}
                </span>
              </div>
            </div>
          </div>
          <div class="row_type">
            <div class="row_title d_rwd_none">備註</div>
            <div class="row_content">
              <div class="textarea_box full">
                <label>
                  <textarea
                    as="textarea"
                    cols="30"
                    rows="10"
                    v-model="store.employeeLeaveData.remark"
                    maxlength="200"
                  >
                  </textarea>
                  <b class="title">備註</b>
                  <span class="textCount">
                    {{ store.employeeLeaveData.remark.length }} / 200</span
                  >
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Form>
    <div class="btn_box jcc three">
      <button type="submit" class="btn yellow img_w16 l_size" form="leaveForm">
        <img src="@/assets/img/icon/save.svg" />
        存檔
      </button>
      <a href="javascript:;" class="btn gray l_size" @click="resetData">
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

<script>
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";
import UserInformation from "@/components/UserInformation.vue";
import showSvg from "@/components/ShowSvg.vue";
import { ref, onMounted, onUnmounted } from "vue";
import { computed } from "@vue/reactivity";
import { Form, Field } from "vee-validate";
import * as Yup from "yup";
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/dist/main.css";
import { format, dateFactory, resetEvent } from "@/assets/js/common.js";
import HourPicker from "@/components/HourPicker.vue";
import { useStoreEmployeeLeave } from "@/store/employeeLeave";
import { useStoreEmployee } from "@/store/employee";
import { useStoreDropdowns } from "@/store/dropdowns";
import { useStoreCompanyOption } from "@/store/companyOptionDetail";
import { useStoreCompanyLeave } from "@/store/companyLeave";
import LightBox from "@/components/LightBox.vue";

export default {
  props: {
    title: String,
  },
  components: {
    UserInformation,
    showSvg,
    Form,
    Field,
    Datepicker,
    HourPicker,
    LightBox,
  },
  setup() {
    const route = useRoute();
    const router = useRouter();
    const store = useStoreEmployeeLeave();
    const storeEmployee = useStoreEmployee();
    const storeDropdowns = useStoreDropdowns();
    const storeCompanyOption = useStoreCompanyOption();
    const storeCompanyLeave = useStoreCompanyLeave();
    const showEmployeeData = ref({});
    const dropdownLeaveTypeList = ref([]);
    const dropdownComputeLeaveTypeList = ref([]);
    const dropdownCompanyOptionList = ref([]);
    const dropdownMaternityLeave = ref([]);
    const leaveType = ref("");
    const companyOption = ref("");
    const computeLeaveTypeVal = ref();
    const resultLeaveType = ref("");
    const remindLightBoxSwitch = ref(false);
    let count;

    const dateTitle = computed(
      () => titleList.get(parseInt(resultLeaveType.value)) || titleList.get(0)
    );
    const titleList = new Map([
      [1, "到職日期"],
      [3, "登記結婚"],
      [10, "預產日期"],
      [0, "發生日期"],
    ]);

    const schema = computed(() => {
      return Yup.object().shape({
        leaveStartDate: Yup.mixed().required("此為必填欄位"),
        leaveEndDate: Yup.mixed().required("此為必填欄位"),
        eventDate: Yup.mixed().required("此為必填欄位"),
        leaveType: Yup.mixed().required("此為必填欄位"),
        leaveHour: Yup.mixed().test(
          "",
          "請輸入有效時數",
          (value) => parseInt(value) > 0
        ),
        companyOptionDetailsId: Yup.mixed().test(
          "",
          "此為必填欄位",
          (value) => {
            if (resultLeaveType.value === "04")
              return typeof value === "number";
            else return true;
          }
        ),
      });
    });

    onBeforeRouteLeave(async (to) => {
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
      const whitelistB = [
        "EmployeeLeaveList",
        "EmployeeLeaveAdd",
        "EmployeeLeaveEdit",
      ];
      // 設置白名單，訪問以下的名稱就可以保留搜尋條件
      if (whitelist.indexOf(to.name) === -1) {
        // 如果不在白名單，就直接reset
        await resetEvent("employee");
      } else {
        store.employeeLeaveData = {
          employeeId: 0,
          companyLeaveHistoryId: null,
          eventDate: null,
          leaveStartDate: null,
          leaveEndDate: null,
          leaveHour: 0,
          remark: "",
          companyOptionDetailsId: null,
        };

        if (whitelistB.indexOf(to.name) === -1) {
          store.getEmployeeLeaveParam.companyLeaveId = null;
          store.getEmployeeLeaveParam.searchStartDate = "";
          store.getEmployeeLeaveParam.searchEndDate = "";
        }
      }
    });

    onMounted(async () => {
      document.querySelector("body").classList.add("loading");
      storeEmployee.employeeParam.isPage = false;
      storeEmployee.employeeParam.employeeId = parseInt(
        route.params.employeeCode
      );

      await Promise.all([
        storeEmployee.actionGetEmployeeAsync(),
        storeDropdowns.actionGetDropdownComputeLeaveTypeAsync(),
      ]);

      // await storeDropdowns.actionGetDropdownLeaveTypeAsync();

      storeCompanyLeave.getCompanyLeaveParam.isPage = false;
      storeCompanyLeave.getCompanyLeaveParam.companyId =
        storeEmployee.resultEmployee.info.companyId;
      await storeCompanyLeave.actionGetCompanyLeaveAsync();
      dropdownLeaveTypeList.value = storeCompanyLeave.resultCompanyLeave.infos;
      showEmployeeData.value = storeEmployee.resultEmployee.info;
      // dropdownLeaveTypeList.value = storeDropdowns.resultDropdownLeaveType;
      dropdownComputeLeaveTypeList.value =
        storeDropdowns.resultComputeLeaveType.infos;
      computeLeaveTypeVal.value = dropdownComputeLeaveTypeList.value.filter(
        (item) => item.value === showEmployeeData.value.computeLeaveType
      )[0].text;
      storeCompanyOption.getCompanyOptionParam.companyId =
        showEmployeeData.value.companyId;
      storeCompanyOption.getCompanyOptionParam.systemOptionId = 2;
      await storeCompanyOption.actionGetCompanyOptionAsync();
      dropdownCompanyOptionList.value = storeCompanyOption.resultDataBox.infos;
      storeCompanyOption.getCompanyOptionParam.systemOptionId = 4;
      await storeCompanyOption.actionGetCompanyOptionAsync();
      dropdownMaternityLeave.value = storeCompanyOption.resultDataBox.infos;
      store.employeeLeaveData.employeeId = showEmployeeData.value.employeeId;
      store.getEmployeeLeaveParam.employeeId =
        showEmployeeData.value.employeeId;
      document.querySelector("body").classList.remove("loading");
      await resetData();
    });

    const resetData = async () => {
      document.querySelector("body").classList.add("loading");
      store.getEmployeeLeaveParam.employeeId = parseInt(
        route.params.employeeCode
      );
      store.getEmployeeLeaveParam.employeeLeaveId = parseInt(
        route.params.employeeLeaveId
      );
      await store.actionGetEmployeeLeaveAsync();
      const resultData = store.resultEmployeeLeave[0];
      store.employeeLeaveData.employeeId =
        parseInt(route.params.employeeCode) ?? null;
      store.employeeLeaveData.leaveStartDate =
        resultData.leaveStartDate ?? null;
      store.employeeLeaveData.leaveEndDate = resultData.leaveEndDate ?? null;
      store.employeeLeaveData.leaveHour = resultData.leaveHour ?? 0;
      store.employeeLeaveData.remark = resultData.remark ?? "";
      store.employeeLeaveData.companyOptionDetailsId =
        resultData.companyOptionDetailsId ?? null;
      store.employeeLeaveData.employeeLeaveId = parseInt(
        route.params.employeeLeaveId
      );
      store.employeeLeaveData.companyLeaveHistoryId =
        resultData.companyLeaveHistoryId;
      store.employeeLeaveData.companyOptionDetailsId =
        resultData.companyOptionDetailsId;
      resultLeaveType.value = dropdownLeaveTypeList.value.find(
        (item) => item.leaveName === resultData.leaveName
      ).leaveType;

      // store.employeeLeaveData.companyOptionDetailsId = dropdownLeaveTypeList.value.find((item) => {
      //   // item.text === resultData.leaveTypeName
      // })
      store.employeeLeaveData.eventDate = resultData.eventDate ?? "";
      document.querySelector("body").classList.remove("loading");
    };

    const mouseEvent = (behavior, situation) => {
      f;
      if (behavior === "down") {
        if (store.employeeLeaveData.leaveHour <= 0 && situation === "minus")
          return;
        let val = situation === "plus" ? 1 : -1;
        store.employeeLeaveData.leaveHour += val;
        count = setInterval(() => {
          if (store.employeeLeaveData.leaveHour <= 0) return;
          store.employeeLeaveData.leaveHour += val;
        }, 100);
      } else clearInterval(count);
    };

    const onSubmit = async (values) => {
      document.querySelector("body").classList.add("loading");
      store.employeeLeaveData.leaveStartDate = store.employeeLeaveData
        .leaveStartDate
        ? format(new Date(store.employeeLeaveData.leaveStartDate))
        : "";
      store.employeeLeaveData.leaveEndDate = store.employeeLeaveData
        .leaveEndDate
        ? format(new Date(store.employeeLeaveData.leaveEndDate))
        : "";
      store.employeeLeaveData.eventDate = store.employeeLeaveData.eventDate
        ? format(new Date(store.employeeLeaveData.eventDate))
        : "";
      await store.actionPutEmployeeLeaveAsync();
      document.querySelector("body").classList.remove("loading");
      if (store.resultErrorMessage !== "") {
        return (remindLightBoxSwitch.value = true);
      }
      router.go(-1);
    };

    const checkLeaveType = (event) => {
      resultLeaveType.value =
        event.target.options[event.target.selectedIndex].getAttribute(
          "data-type"
        );
      store.employeeLeaveData.companyOptionDetailsId = null;
    };

    const checkTime = () => {
      if (
        store.employeeLeaveData.leaveStartDate &&
        store.employeeLeaveData.leaveEndDate
      ) {
        if (
          new Date(store.employeeLeaveData.leaveStartDate) >
          new Date(store.employeeLeaveData.leaveEndDate)
        ) {
          store.employeeLeaveData.leaveEndDate = null;
        }
      }
    };

    return {
      store,
      router,
      showEmployeeData,
      dropdownLeaveTypeList,
      dropdownCompanyOptionList,
      leaveType,
      companyOption,
      computeLeaveTypeVal,
      dateTitle,
      schema,
      resultLeaveType,
      remindLightBoxSwitch,
      dropdownMaternityLeave,
      mouseEvent,
      onSubmit,
      resetData,
      format,
      checkLeaveType,
      checkTime,
      dateFactory,
    };
  },
};
</script>
