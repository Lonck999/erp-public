<template>
  <LightBox :lightBoxSwitch="lightBoxSwitch" :small="true" class="clock_jump">
    <div class="light_remind_text normal">
      <p v-if="stop">
        <img src="@/assets/img/icon/warning.svg" />
      </p>
      <p v-else>
        <img src="@/assets/img/icon/check-mark.svg" />
      </p>
      <p v-if="stop">{{ statusText }}</p>
      <p v-else>補卡申請成功</p>
    </div>
    <div class="btn_box jcc">
      <a
        href="javascript:;"
        class="btn deep l_size long_size"
        @click="closeJump"
        v-if="stop"
      >
        關閉
      </a>
      <router-link
        to="/CompensateList"
        class="btn deep l_size long_size"
        v-else
      >
        返回補卡申請列表
      </router-link>
    </div>
  </LightBox>

  <DepartmentSelect
    :companyId="erpUserInfo?.companyId ?? null"
    @departmentTree="getDepartmentTreeData"
  />

  <div class="content_box">
    <UserInformation />
    <p class="out_title">{{ title }}</p>
    <Form
      class="content_main mt_0"
      id="compensateForm"
      name="compensateForm"
      @submit="onSubmit"
      @invalid-submit="onInvalidSubmit"
      :validation-schema="schema"
      v-slot="{ errors }"
    >
      <div class="label_form">
        <div class="select_box fullup">
          <label class="select_main">
            <select required v-model="situation" @change="situationChange">
              <option value="A" v-if="routeLimit?.isUpdate">補卡代理人</option>
              <option value="B" v-if="disabledSituation === 'B'">
                非固定時間工時制
              </option>
              <option value="C" v-if="disabledSituation === 'C'">本人</option>
            </select>
            <b class="title">補卡身份</b>
            <Svg name="arrow_b"></Svg>
          </label>
        </div>

        <template v-if="situation === 'A'">
          <div class="department_box">
            <template v-for="(select, id) in dropdownDepartmentList" :key="id">
              <div
                class="select_box"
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
                  <Svg name="arrow_b"></Svg>
                </label>
              </div>
            </template>
          </div>

          <div
            class="select_box"
            :class="{
              type_red: errors.employeeId,
              // disabled: loading
            }"
          >
            <label class="select_main">
              <Field
                as="select"
                name="employeeId"
                required
                v-model="store.postClockAmendParam.employeeId"
                @change="getClockInData(store.postClockAmendParam.employeeId)"
              >
                <option value="" selected disabled>請選擇</option>
                <template v-for="(item, id) in dropdownEmployeeList" :key="id">
                  <option
                    :value="item.employeeId"
                    v-if="
                      item.employeeId !== erpUserInfo.employeeId && item.status
                    "
                  >
                    {{ item.employeeName }}
                  </option>
                </template>
              </Field>
              <b class="title">員工姓名</b>
              <Svg name="arrow_b"></Svg>
            </label>
            <!-- <span v-show="errors.employeeId" class="remind_text">{{
                errors.employeeId
              }}</span> -->
          </div>
        </template>

        <div class="select_box fullup">
          <label class="select_main">
            <select
              required
              v-model="store.getPostClockAmendDataBox.clockAmendType"
            >
              <option value="IN">上班卡</option>
              <option value="OUT">下班卡</option>
              <option
                value="ALL"
                v-if="
                  situation === 'C' ||
                  (situation === 'A' && secSituation !== 'B')
                "
              >
                全天
              </option>
            </select>
            <b class="title">卡別</b>
            <Svg name="arrow_b"></Svg>
          </label>
        </div>

        <!-- <div class="row_type with_normal_item" v-if="situation !== 'B'">
          <div class="row_title">補卡時間</div>
          <div class="row_content c3">09:00</div>
        </div> -->

        <div
          class="text_box has_icon date fullup"
          :class="{ type_red: errors.DateTime }"
        >
          <label class="text_main">
            <Field
              type="date"
              v-slot="{ field }"
              name="DateTime"
              v-model="DateTimeText"
            >
              <Datepicker
                class="date_picker_fit"
                :class="{ haveVal: DateTimeText }"
                week-start="0"
                locale="zh-TW"
                hideOffsetDates
                autoApply
                showNowButton
                nowButtonLabel="TODAY"
                :clearable="true"
                :enableTimePicker="false"
                :format="format"
                v-model="DateTimeText"
                v-bind="field"
              >
                <template #input-icon>
                  <Svg name="date"></Svg>
                </template>
              </Datepicker>
            </Field>
            <b class="title" :class="{ focus: DateTimeText }">*補卡日期</b>
          </label>
          <span class="remind_text" v-show="errors.DateTime">
            {{ errors.DateTime }}
          </span>
        </div>
        <template
          v-if="
            situation === 'B' || (situation === 'A' && secSituation === 'B')
          "
        >
          <div
            class="text_box fullup"
            :class="{ type_red: errors.compensateTime }"
          >
            <label class="text_main has_date">
              <NConfigProvider :theme-overrides="themeOverrides">
                <Field type="time" name="compensateTime" v-slot="{ field }">
                  <NTimePicker
                    v-model:formatted-value="
                      store.postClockAmendParam.clockAmendTime
                    "
                    value-format="HH : mm"
                    format="HH : mm"
                    placeholder=""
                    :minutes="mins"
                    @blur="blurTest"
                    @focus="focusStatus"
                    :actions="null"
                    v-bind="field"
                    :input-readonly="true"
                  >
                    <template #icon>
                      <Svg name="clock-wide"></Svg>
                    </template>
                  </NTimePicker>
                </Field>
              </NConfigProvider>
              <span class="remind_text" v-show="errors.compensateTime">
                {{ errors.compensateTime }}
              </span>
              <b
                class="title"
                :class="{ focus: store.postClockAmendParam.clockAmendTime }"
                >補卡時間</b
              >
            </label>
          </div>
        </template>
        <template
          v-if="
            situation === 'C' || (situation === 'A' && secSituation === 'C')
          "
        >
          <!-- <div class="text_box fullup">
            <label class="text_main stop_event">
              <input
                type="text"
                required
                :value="
                  store.getPostClockAmendDataBox.clockAmendType === 'OUT'
                    ? clockTime.end
                    : clockTime.start
                "
              />
              <b class="title">補卡時間</b>
            </label>
          </div> -->
        </template>
        <!-- <div class="row_type">
          <div class="row_title">合計時數</div>
          <div class="row_content">3.00 小時</div>
        </div> -->
        <div
          class="fullup textarea_box"
          :class="{ type_red: errors.compensateText }"
        >
          <label for="">
            <Field
              as="textarea"
              name="compensateText"
              id=""
              cols="30"
              rows="10"
              v-model="store.getPostClockAmendDataBox.clockAmendRemark"
            ></Field>
            <b class="title">申請說明</b>
          </label>
          <span class="remind_text" v-show="errors.compensateText">
            {{ errors.compensateText }}
          </span>
        </div>
      </div>
    </Form>
    <div class="btn_box jcc">
      <button
        type="submit"
        class="btn yellow img_w16 l_size use_svg"
        form="compensateForm"
      >
        <Svg name="send"></Svg> 送出申請
      </button>
      <router-link
        :to="{
          name: 'CompensateList',
        }"
        class="btn gray l_size"
      >
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </router-link>
    </div>
  </div>
</template>

<script>
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";
import { ref, computed, onMounted, onUnmounted } from "vue";
import router from "@/router";

import UserInformation from "@/components/UserInformation.vue";
import Svg from "@/components/ShowSvg.vue";
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/dist/main.css";
import LightBox from "@/components/LightBox.vue";
import { format } from "@/assets/js/common.js";
import { NTimePicker, NConfigProvider } from "naive-ui";

import { Form, Field } from "vee-validate";
import * as Yup from "yup";

import { useStoreClock } from "@/store/clock";
import { useStoreEmployee } from "@/store/employee";
import { useStoreCheckIn } from "@/store/checkIn";
import { routeInfo, resetEvent } from "@/assets/js/common";
import DepartmentSelect from "@/components/GetDepartmentData.vue";

export default {
  props: {
    title: String,
  },
  components: {
    UserInformation,
    Svg,
    Datepicker,
    Form,
    Field,
    LightBox,
    NTimePicker,
    NConfigProvider,
    DepartmentSelect,
  },
  setup() {
    const store = useStoreClock();
    const storeEmployee = useStoreEmployee();
    const storeClock = useStoreCheckIn();
    const route = useRoute();
    const router = useRouter();
    const dropdownDepartmentList = ref([]);
    const dropdownEmployeeList = ref([]);
    const departmentNameSelect = ref([null]);
    const disabledSituation = ref("");
    const clockTime = ref({
      start: "",
      end: "",
    });
    let DateTimeText = ref();
    let erpUserInfo = ref(null);
    let situation = ref("");
    let secSituation = ref("A");
    let isFirstLoading = true;

    onBeforeRouteLeave(async(to)=>{
      // 該事件在跳轉時執行
      const whitelist = ["CompensateList", "Compensate", "CompensateView"];
      // 設置白名單，訪問以下的名稱就可以保留搜尋條件
      if (
        whitelist.indexOf(
          to.name
        ) === -1
      ) {
        // 如果不在白名單，就直接reset
        await resetEvent("compensate");
      } else {
        store.getPostClockAmendDataBox.clockAmendRemark = "";
        store.getPostClockAmendDataBox.clockAmendTime = null;
        store.getPostClockAmendDataBox.employeeId = null;
      }
    });

    onMounted(async () => {
      document.querySelector("body").classList.add("loading");
      erpUserInfo.value = JSON.parse(localStorage.getItem("erpUserInfo"));
      DateTimeText.value = erpUserInfo.value.loginTime.split(" ")[0];

      storeClock.param_clockTime.companyId = erpUserInfo.value.companyId;
      storeEmployee.employeeParam.companyId = erpUserInfo.value.companyId;
      storeEmployee.employeeParam.isPage = false;
      await getClockInData(erpUserInfo.value.employeeId);
      if (route.params.type == "IN") {
        store.getPostClockAmendDataBox.clockAmendType = "IN";
      } else {
        store.getPostClockAmendDataBox.clockAmendType = "OUT";
      }
      document.querySelector("body").classList.remove("loading");
    });

    const schema = computed(() => {
      if (situation.value === "A" && secSituation.value === "A") {
        return Yup.object().shape({
          employeeId: Yup.mixed().required("此為必填欄位"),
          compensateText: Yup.string().required("此為必填欄位"),
          DateTime: Yup.mixed().nullable().required("此為必填欄位"),
        });
      } else if (situation.value === "A" && secSituation.value === "B") {
        return Yup.object().shape({
          employeeId: Yup.mixed().required("此為必填欄位"),
          compensateText: Yup.string().required("此為必填欄位"),
          DateTime: Yup.mixed().nullable().required("此為必填欄位"),
          compensateTime: Yup.mixed().nullable().required("此為必填欄位"),
        });
      } else if (situation.value === "A" && secSituation.value === "C") {
        return Yup.object().shape({
          employeeId: Yup.mixed().required("此為必填欄位"),
          compensateText: Yup.string().required("此為必填欄位"),
          DateTime: Yup.mixed().nullable().required("此為必填欄位"),
        });
      } else if (situation.value === "B") {
        return Yup.object().shape({
          compensateText: Yup.string().required("此為必填欄位"),
          DateTime: Yup.mixed().nullable().required("此為必填欄位"),
          compensateTime: Yup.string().nullable().required("此為必填欄位"),
        });
      } else {
        return Yup.object().shape({
          compensateText: Yup.string().required("此為必填欄位"),
          DateTime: Yup.mixed().nullable().required("此為必填欄位"),
        });
      }
    });

    const onInvalidSubmit = ({ values, errors, results }) => {
      const target = document.querySelector(".type_red");
      if (target) {
        const ww = window.innerWidth;
        let height;
        if (ww < 1024) {
          height = target.offsetTop - 88;
        } else {
          height = target.offsetTop - 16;
        }
        window.scroll({
          top: height,
          behavior: "smooth",
        });
      }
    };

    let lightBoxSwitch = ref(false);

    const closeJump = () => {
      lightBoxSwitch.value = false;
    };

    let statusText = ref();
    let stop = ref(false);

    const sendApi = async () => {
      if (store.getPostClockAmendDataBox.clockAmendRemark == "") {
        return;
      } else {
        document.querySelector("body").classList.add("loading");
        store.getPostClockAmendDataBox.clockDate = new Date(
          DateTimeText.value
        ).toLocaleDateString();
        const res = await store.actionPostClockAmendAsync();
        lightBoxSwitch.value = true;
        if (!res.data.status) {
          stop.value = true;
          statusText.value = res.data.errorMessage;
        } else {
          stop.value = false;
        }
        document.querySelector("body").classList.remove("loading");
      }
    };

    const onSubmit = (values) => {
      sendApi();
    };

    const compensateTime = ref();
    const mins = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
    const focusTarget = ref();
    const focusStatus = (event) => {
      focusTarget.value = event.target;
      event.target.classList.add("focus");
    };
    const themeOverrides = {
      common: {
        primaryColor: "#18bfbf",
      },
      Input: {
        border: "none",
        borderHover: "1px solid transparent",
        borderFocus: "none",
        boxShadowFocus: "none",
        boxShadowError: "none",
        caretColor: "#18bfbf",
        iconSize: "18px",
        suffixTextColor: "currentColor",
      },
      Alert: {
        border: "3px solid blue",
      },
      TimePicker: {
        iconColor: "currentColor",
      },
    };

    const blurTest = (event) => {
      focusTarget.value.classList.remove("focus");
    };

    const routeLimit = computed(() =>
      routeInfo.value.find((item) => item?.menuName === "WorkflowItemList")
    );

    const getDepartmentTreeData = async (data) => {
      document.querySelector("body").classList.add("loading");
      dropdownDepartmentList.value = data;
      let i = data.length;
      while (i--) i === 0 ? null : departmentNameSelect.value.push(null);
      await getEmployee(null);
      document.querySelector("body").classList.remove("loading");
    };

    const departmentEvent = async (selectId) => {
      document.querySelector("body").classList.add("loading");
      let nullSwitch;
      for (let i in departmentNameSelect.value) {
        if (nullSwitch) departmentNameSelect.value[i] = null;
        if (parseInt(departmentNameSelect.value[i]) === selectId)
          nullSwitch = true;
        if (departmentNameSelect.value[i] === null) {
          if (parseInt(i) === 0) await getEmployee(null);
          nullSwitch = true;
        } else {
          await getEmployee(parseInt(departmentNameSelect.value[i]));
        }
      }
      document.querySelector("body").classList.remove("loading");
    };

    const getEmployee = async (e) => {
      // 撈員工資料，用來做代理人的下拉選單
      document.querySelector("body").classList.add("loading");
      store.postClockAmendParam.employeeId = null;
      dropdownEmployeeList.value = [];
      storeEmployee.employeeParam.departmentId = e === "all" ? null : e;
      await storeEmployee.actionGetEmployeeAsync();
      dropdownEmployeeList.value = storeEmployee.resultEmployee.infos;
      document.querySelector("body").classList.remove("loading");
    };

    const getClockInData = async (e) => {
      document.querySelector("body").classList.add("loading");
      storeEmployee.employeeWorkTypeParam.employeeId = e;
      await storeEmployee.actionGetEmployeeWorkTypeAsync();

      if (isFirstLoading) {
        situation.value =
          storeEmployee.resultEmployeeWorkType.info === "01" ? "C" : "B";
        if (storeEmployee.resultEmployeeWorkType.info === "01") {
          await getClockTime(erpUserInfo.value.clocktimeId);
        }
        disabledSituation.value = situation.value;
        isFirstLoading = false;
      } else {
        secSituation.value =
          storeEmployee.resultEmployeeWorkType.info === "01" ? "C" : "B";

        if (storeEmployee.resultEmployeeWorkType.info === "01") {
          const pickEmployee = storeEmployee.resultEmployee.infos.find(
            (item) => item.employeeId === e
          );
          await getClockTime(pickEmployee.clocktimeId);
        }
      }
      document.querySelector("body").classList.remove("loading");
    };

    const getClockTime = async (pikeClocktimeId) => {
      document.querySelector("body").classList.add("loading");
      await storeClock.getClocktimeAsync();
      const res = storeClock.data_clocktime.infos.find(
        (item) => item.clocktimeId === pikeClocktimeId
      );
      clockTime.value.start = res.shiftStart;
      clockTime.value.end = res.shiftEnd;
      document.querySelector("body").classList.remove("loading");
    };

    const situationChange = () => {
      store.getPostClockAmendDataBox.clockAmendRemark = "";
      store.getPostClockAmendDataBox.clockAmendTime = null;
      store.getPostClockAmendDataBox.employeeId = null;
    };

    return {
      store,
      LightBox,
      DateTimeText,
      format,
      schema,
      onInvalidSubmit,
      lightBoxSwitch,
      closeJump,
      statusText,
      stop,
      sendApi,
      onSubmit,
      situation,
      compensateTime,
      themeOverrides,
      blurTest,
      mins,
      focusStatus,
      focusTarget,
      routeLimit,
      storeEmployee,
      dropdownDepartmentList,
      dropdownEmployeeList,
      departmentNameSelect,
      getDepartmentTreeData,
      departmentEvent,
      erpUserInfo,
      disabledSituation,
      secSituation,
      getClockInData,
      clockTime,
      situationChange,
    };
  },
};
</script>

<style lang="scss" scoped></style>
