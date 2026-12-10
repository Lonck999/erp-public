<template>
  <div class="content_box">
    <LightBox :lightBoxSwitch="lightBoxSwitch" class="small">
      <template v-if="isApprove">
        <div class="light_remind_text normal">
          <p><img src="@/assets/img/icon/check-mark.svg" /></p>
          <p>簽核成功</p>
        </div>
        <div class="btn_box jcc">
          <button class="btn deep l_size long_size" @click="$router.go(-1)">
            返回簽核列表
          </button>
        </div>
      </template>
      <template v-else>
        <div class="light_remind_text normal">
          <p><img src="@/assets/img/icon/warning.svg" /></p>
          <div class="light_box_title">簽核駁回</div>

          <div class="textarea_box full" :class="{ type_red: errorMessage }">
            <label>
              <textarea
                name="overtimeRemark"
                cols="30"
                rows="10"
                v-model="vee_value"
                maxlength="200"
              />

              <b class="title">駁回理由</b>
              <span class="textCount"> {{ vee_value?.length ?? 0 }} / 200</span>

              <span class="remind_text" v-show="errorMessage">
                {{ errorMessage }}
              </span>
            </label>
          </div>
        </div>
        <div class="btn_box jcc">
          <button class="btn pink l_size" @click="rejectEvent()">駁回</button>
          <button class="btn gray l_size" @click="lightBoxSwitch = false">
            取消
          </button>
        </div>
      </template>
    </LightBox>

    <LightBox :lightBoxSwitch="remindLightBoxSwitch" :small="true">
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/warning.svg" />
        <p>
          {{ workflowMessage }}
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

    <LightBox :lightBoxSwitch="passengersLightBoxSwitch" :small="true">
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/check-mark.svg" />
        <p> 新增同車人員成功! </p>
      </div>
      <div class="btn_box jcc">
        <a
        href="javascript:;"
        class="btn deep l_size long_size"
        @click="passengersLightBoxSwitch = false; $router.push({name: 'BusinessTripList'});">
          返回簽核列表
        </a>
      </div>
    </LightBox>
    <UserInformation />
    <p class="out_title">{{ title }}</p>
    <div class="content_main mt_0 ">
      <div class="label_form">
        <div class="row_type stop_event">
          <div class="row_title d_rwd_none">申請人</div>
          <div class="row_content">
            <div class="text_box">
              <label class="text_main">
                <input type="text" :value="businessTripData?.employeeName" />
                <b class="title">申請人</b>
              </label>
            </div>
          </div>
        </div>
        <div class="row_type stop_event">
          <div class="row_title d_rwd_none">開始時間</div>
          <div class="row_content c3">
            <div class="text_box">
              <label class="text_main">
                <input
                  type="text"
                  :value="
                    businessTripData?.gooutStartDate
                      ? new Date(
                          businessTripData?.gooutStartDate
                        ).toLocaleDateString()
                      : ''
                  "
                />
                <b class="title">開始日期</b>
              </label>
            </div>

            <div class="text_box">
              <label class="text_main">
                <input
                  type="text"
                  :value="
                    businessTripData?.gooutStartDate
                      ? dateFactory.timeFormatWithZeroDeleteSec(
                          new Date(businessTripData?.gooutStartDate)
                        )
                      : ''
                  "
                />
                <b class="title">開始時間</b>
              </label>
            </div>
          </div>
        </div>
        <div class="row_type stop_event">
          <div class="row_title d_rwd_none">結束時間</div>
          <div class="row_content c3">
            <div class="text_box">
              <label class="text_main">
                <input
                  type="text"
                  :value="
                    businessTripData?.gooutEndDate
                      ? new Date(
                          businessTripData?.gooutEndDate
                        ).toLocaleDateString()
                      : ''
                  "
                />
                <b class="title">結束日期</b>
              </label>
            </div>

            <div class="text_box">
              <label class="text_main">
                <input
                  type="text"
                  :value="
                    businessTripData?.gooutEndDate
                      ? dateFactory.timeFormatWithZeroDeleteSec(
                          new Date(businessTripData?.gooutEndDate)
                        )
                      : ''
                  "
                />
                <b class="title">結束時間</b>
              </label>
            </div>
          </div>
        </div>
        <div class="row_type stop_event">
          <div class="row_title">打卡</div>
          <div class="row_content">
            <div class="radio_box">
              <div class="radio_main">
                <label>
                  <input
                    type="radio"
                    :value="false"
                    required
                    v-model="businessTripData.isFreeClock"
                  />
                  <b></b>
                  是
                </label>
                <label>
                  <input
                    type="radio"
                    :value="true"
                    required
                    v-model="businessTripData.isFreeClock"
                  />
                  <b></b>
                  否
                </label>
              </div>
            </div>
          </div>
        </div>

        <!-- 借車資訊 -->
        <template v-if="businessTripData?.rentCarStartTime">
          <div class="row_type stop_event">
            <div class="row_title d_rwd_none">借車 <br />開始時間</div>
            <div class="row_content c3">
              <div class="text_box">
                <label class="text_main">
                  <input
                    type="text"
                    :value="
                      businessTripData?.rentCarStartTime
                        ? new Date(
                            businessTripData?.rentCarStartTime
                          ).toLocaleDateString()
                        : ''
                    "
                  />
                  <b class="title">
                    <span class="d_web_none">借車</span>
                    開始日期
                  </b>
                </label>
              </div>
  
              <div class="text_box">
                <label class="text_main">
                  <input
                    type="text"
                    :value="
                      businessTripData?.rentCarStartTime
                        ? dateFactory.timeFormatWithZeroDeleteSec(
                            new Date(businessTripData?.rentCarStartTime)
                          )
                        : ''
                    "
                  />
                  <b class="title">
                    <span class="d_web_none">借車</span>
                    開始時間
                  </b>
                </label>
              </div>
            </div>
          </div>
          <div class="row_type stop_event">
            <div class="row_title d_rwd_none">借車 <br />結束時間</div>
            <div class="row_content c3">
              <div class="text_box">
                <label class="text_main">
                  <input
                    type="text"
                    :value="
                      businessTripData?.rentCarEndTime
                        ? new Date(
                            businessTripData?.rentCarEndTime
                          ).toLocaleDateString()
                        : ''
                    "
                  />
                  <b class="title">
                    <span class="d_web_none">借車</span>
                    結束日期
                  </b>
                </label>
              </div>
  
              <div class="text_box">
                <label class="text_main">
                  <input
                    type="text"
                    :value="
                      businessTripData?.rentCarEndTime
                        ? dateFactory.timeFormatWithZeroDeleteSec(
                            new Date(businessTripData?.rentCarEndTime)
                          )
                        : ''
                    "
                  />
                  <b class="title">
                    <span class="d_web_none">借車</span>
                    結束時間
                  </b>
                </label>
              </div>
            </div>
          </div>
          <div class="row_type stop_event">
            <div class="row_title d_rwd_none">車用租借</div>
            <div class="row_content">
              <div class="text_box">
                <label class="text_main">
                  <input type="text" :value="carNumber" />
                  <b class="title">車號</b>
                </label>
              </div>
            </div>
          </div>
        </template>

        <div class="row_type stop_event">
          <div class="row_title d_rwd_none">上班時段</div>
          <div class="row_content">
            <div class="text_box">
              <label class="text_main">
                <input type="text" :value="businessTripData?.clocktimeName" />
                <b class="title">上班時段</b>
              </label>
            </div>
          </div>
        </div>
        <div class="row_type stop_event" v-if="!businessTripData?.isFreeClock">
          <div class="row_title">打卡地點</div>
          <div class="row_content">
            <div class="radio_box">
              <div class="radio_main">
                <label>
                  <input
                    type="radio"
                    :value="true"
                    required
                    v-model="businessTripData.isClockAnywhere"
                  />
                  <b></b>
                  任意地點
                </label>
                <label>
                  <input
                    type="radio"
                    :value="false"
                    required
                    v-model="businessTripData.isClockAnywhere"
                  />
                  <b></b>
                  定位地點
                </label>
              </div>
            </div>
          </div>
        </div>
        <div
          class="row_type stop_event"
          v-if="
            businessTripData?.isFreeClock === false &&
            businessTripData?.isClockAnywhere === false
          "
        >
          <div class="row_title d_rwd_none">外出地點</div>
          <div class="row_content">
            <div class="text_box full">
              <label class="text_main">
                <input type="text" :value="businessTripData?.gooutAddress" />
                <b class="title">外出地點</b>
              </label>
            </div>
          </div>
        </div>
        <div
          class="row_type stop_event"
          v-if="
            businessTripData?.isFreeClock === false &&
            businessTripData?.isClockAnywhere === false
          "
        >
          <div class="row_title d_rwd_none">GPS打卡誤差值<br />(公尺)</div>
          <div class="row_content">
            <div class="text_box full">
              <label class="text_main">
                <input type="text" :value="businessTripData?.allowableMeter" />
                <b class="title">GPS打卡誤差值(公尺)</b>
              </label>
            </div>
          </div>
        </div>
        <div class="row_type">
          <div class="row_title d_rwd_none">申請說明</div>
          <div class="row_content">
            <div class="textarea_box full">
              <label>
                <textarea
                  cols="30"
                  rows="10"
                  :value="businessTripData?.gooutRemark"
                  readonly
                ></textarea>
                <b class="title">申請說明</b>
              </label>
            </div>
          </div>
        </div>
        <!-- 同車人員 -->
        <div class="row_type" v-if="businessTripData?.fellowPassengers?.length > 0">
          <div class="row_title d_rwd_none">同車人員</div>
          <div class="row_content break stop_event">
            <div class="text_box right_icon" v-for="(passenger, index) in businessTripData?.fellowPassengers" :key="index">
              <label class="text_main">
                <input type="text" :value="passengersName(passenger)" />
                <b class="title">同車人員{{ index + 1 }}</b>
              </label>
            </div>
          </div>
        </div>

        <div class="row_type" v-if="!editPassengers && businessTripData?.carId && dropdownFellowPassengers.length > 0">
          <div class="row_title d_rwd_none"></div>
          <div class="row_content">
            <div class="btn_box">
              <button class="btn deep img_w16 l_size" @click="editPassengers = true">
                新增同車人員
              </button>
            </div>
          </div>
        </div>

        <Form
        v-if="editPassengers"
        id="passengerForm"
        name="passengerForm"
        class="row_type"
        @submit="onSubmit"
        @invalid-submit="onInvalidSubmit"
        :validation-schema="schema"
        v-slot="{ errors }"
        >
          <div class="row_title d_rwd_none">{{ businessTripData?.fellowPassengers?.length > 0 ? "" : "同車人員" }}</div>
          <div
            class="row_content break"
            :class="{ stop_event: false }"
          >
            <FieldArray name="passenger" v-slot="{ push, remove, update }">
              <template
                v-for="(pass, index) in seqFellowPassengers"
                :key="index"
              >
                <div
                  class="select_box right_icon"
                  :class="{ type_red: errors[`passenger[${index}]`] }"
                >
                  <label
                    class="select_main"
                    :class="{ disabled: false }"
                  >
                    <Field
                      as="select"
                      :name="`passenger[${index}]`"
                      required
                      v-model="seqFellowPassengers[index]"
                    >
                      <option value="" selected disabled>請選擇</option>
                      <option
                        v-for="people in dropdownFellowPassengers"
                        :key="people.value"
                        :value="people.value"
                      >
                        {{ people.text }}
                      </option>
                    </Field>
                    <b class="title">同車人員{{ businessTripData?.fellowPassengers?.length + index + 1 }}</b>
                    <Svg name="arrow_b"></Svg>
                  </label>
                  <span
                    v-show="errors[`passenger[${index}]`]"
                    class="remind_text"
                  >
                    {{ errors[`passenger[${index}]`] }}
                  </span>
                  <a
                    href="javascript:;"
                    class="icon"
                    @click="seqFellowPassengers.splice(index, 1), update()"
                    v-if="seqFellowPassengers.length > 1"
                  >
                    <Svg name="remove"></Svg>
                  </a>
                </div>
              </template>
              <a
                v-if="dropdownFellowPassengers.length > 1 && dropdownFellowPassengers.length > seqFellowPassengers.length"
                href="javascript:;"
                class="c_main"
                @click="
                  seqFellowPassengers.length >=
                  dropdownFellowPassengers.length
                    ? null
                    : seqFellowPassengers.push(null)
                "
              >
                +新增
              </a>
            </FieldArray>
          </div>
        </Form>
      </div>
    </div>
    <template
      v-if="store.resultWorkflowItemView?.info?.workflowItemId !== null"
    >
      <p class="out_title">簽核進度</p>
      <div class="flow_table_box">
        <table>
          <thead>
            <tr>
              <th class="status"></th>
              <th class="nowrap">簽核角色</th>
              <th class="nowrap">簽核者</th>
              <th class="tc">簽核時間</th>
              <th class="nowrap tc flow">簽核</th>
              <th v-if="hasRejectRemark">駁回原因</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(data, id) in store.resultWorkflowItemStep.infos"
              :key="id"
            >
              <td
                class="status"
                :class="
                  data.isApprove !== null
                    ? 'computed'
                    : store.resultWorkflowItemStep.infos[id - 1]?.isApprove ===
                      true
                    ? 'edit'
                    : 'none'
                "
                :data-id="id"
              >
                <b></b>
              </td>
              <td class="nowrap flow_role">{{ data.flowRoleName }}</td>
              <td class="nowrap workflow_role" :data-role="data.flowRoleName">
                {{ data.employeeName }}
              </td>
              <td class="tc" :class="data.workflowDate ? 'flow_time' : null">
                {{
                  data.workflowDate
                    ? dateFactory.dateFormatWithZero(
                        new Date(data.workflowDate)
                      )
                    : ""
                }}
                {{
                  data.workflowDate
                    ? dateFactory.timeFormatWithZeroDeleteSec(
                        new Date(data.workflowDate)
                      )
                    : ""
                }}
              </td>
              <td
                class="nowrap flow tc"
                :class="data.isApprove ? 'green' : 'red'"
              >
                <span>{{
                  data.isApprove
                    ? "同意"
                    : data.isApprove === false
                    ? "駁回"
                    : "尚未簽核"
                }}</span>
              </td>
              <td class="reason" v-if="hasRejectRemark">
                {{ data.rejectRemark }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
    <div class="btn_box jcc" :class="{ three: isFromWorkflow }">
      <!-- <router-link
        v-if="routerToWorkflowItem"
        :to="{
          name: 'WorkflowItemList',
          params: {
            workFlowType: '08',
            companyId:3
          },
        }"
        class="btn gray l_size"
      >
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </router-link> -->
      <button
        v-if="editPassengers"
        type="submit"
        class="btn yellow img_w16 l_size use_svg"
        form="passengerForm"
      >
        <Svg name="send"></Svg> 送出申請
      </button>
      <a href="javascript:;" class="btn gray l_size" @click="$router.go(-1)">
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </a>
      <a
        href="javascript:;"
        class="btn search l_size img_w16"
        @click="approveEvent()"
        v-if="isFromWorkflow"
      >
        <Svg name="check"></Svg>
        簽核同意
      </a>
      <a
        href="javascript:;"
        class="btn pink l_size img_w16"
        @click="
          lightBoxSwitch = true;
          isApprove = false;
        "
        v-if="isFromWorkflow"
      >
        <Svg name="delete"></Svg>
        簽核駁回
      </a>
    </div>
  </div>
</template>

<script>
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";
import { ref, computed, onMounted, onUnmounted } from "vue";
import UserInformation from "@/components/UserInformation.vue";
import Svg from "@/components/ShowSvg.vue";
import { resetEvent, dateFactory, applyEvent } from "@/assets/js/common.js";
import { useStoreWorkflowItem } from "@/store/workflowItem";
import { useStoreDropdowns } from "@/store/dropdowns";
import { useStoreGoOut } from "@/store/BusinessTrip";
import { routeInfo } from "@/assets/js/common";
import LightBox from "@/components/LightBox.vue";
import { useField, Form, Field, FieldArray } from "vee-validate";
import * as Yup from "yup";

export default {
  props: {
    title: String,
  },
  components: {
    UserInformation,
    Svg,
    LightBox,
    Form,
    Field,
    FieldArray,
  },
  setup() {
    const store = useStoreWorkflowItem();
    const store_dropdown = useStoreDropdowns();
    const store_goOut = useStoreGoOut();

    const route = useRoute();
    const router = useRouter();
    const businessTripData = ref({});
    // 抓車牌號碼
    const carNumber = computed(() => {
      const carId = store.resultWorkflowItemView.info.carId;
      const currentCar = store_dropdown.dropdown_car.find(car => car.value === carId);
      return currentCar ? currentCar.text : "車用主管尚未配車";
    })
    const routerToWorkflowItem = computed(
      () =>
        router.options.history.state.back?.split("/")[1] === "WorkflowItemList"
    );
    const hasRejectRemark = computed(() =>
      store.resultWorkflowItemStep.infos.find((item) => item.rejectRemark)
    );
    const isFromWorkflow = computed(
      () =>
        route.params.fromWorkflow &&
        route.params.fromWorkflow !== "-1" &&
        routeInfo.value.find((item) => item.menuName === "WorkflowItemList")
          ?.isUpdate
    );
    const remindLightBoxSwitch = ref(false);
    const lightBoxSwitch = ref(false);
    const workflowMessage = ref("");
    const {
      value: vee_value,
      errorMessage,
      errors,
      validate,
    } = useField("vee_test", Yup.string().required("此為必填欄位"));
    const isApprove = ref(false);

    // 同車人員 ===============================================
    const editPassengers = ref(false);
    const passengersLightBoxSwitch = ref(false);
    const addPassengersSuccess = ref(false);
    const onSubmit = async () => {

      store_goOut.postFellowPassengerDataBox.gooutId = businessTripData.value.gooutId;
      store_goOut.postFellowPassengerDataBox.employeeIds = seqFellowPassengers.value;
      const res = await store_goOut.actionPostFellowPassengerAsync();

      if(res.data.status) {
        addPassengersSuccess.value = true;
      } else {
        addPassengersSuccess.value = false;
      }

      passengersLightBoxSwitch.value = true;
    }
    const onInvalidSubmit = ({ values, errors, results }) => {};
    const schema = computed(() => {
      return Yup.object().shape({
      passenger: Yup.array().of(
        Yup.mixed()
          .test(
            "required-except-first",
            "非必填請只留第一個空白欄位",
            (value, context) => {
              const currentIndex = parseInt(
                context.path.match(/\[(\d+)\]/)[1]
              );
              // 第一個欄位
              if (currentIndex === 0) {
                return true; // 第一個欄位允許為空
              }
              // 其他欄位
              return value !== null;
            }
          )
          .test("unique", "同車人員不能重複", (value, context) => {
            const array = context.parent;
            if (!value) return true; // 如果值為空,讓上面的驗證處理
            const index = array.indexOf(value);
            const lastIndex = array.lastIndexOf(value);
            return index === lastIndex;
          })
        ),
      });
    });

    // 當選擇時間改變時，就去更新車型下拉選單，判斷該時間是有人租借
    const updateDropdown = async () => {
      document.querySelector("body").classList.add("loading");
      const params = {
        searchDateStart: businessTripData.value.gooutStartDate,
        searchDateEnd: businessTripData.value.gooutEndDate,
      }
      await store_dropdown.actionGetDropdownFellowPassengersAsync(params);
      document.querySelector("body").classList.remove("loading");
    };
    
    let erpUserInfo = ref(JSON.parse(localStorage.getItem("erpUserInfo")));
    // 目前加入序列的同車人員
    const seqFellowPassengers = ref([null]);

    // 篩選掉自己的同車人員清單
    const dropdownFellowPassengers = computed(() => {
      // 篩選掉自己
      const filteredPassengers =
      store_dropdown.resultDropdownFellowPassengers.filter(
          (item) => item.value !== erpUserInfo.value.employeeId
        );
      // 篩選掉重複的人員
      if (businessTripData.value?.fellowPassengers?.length > 0 ) {
        const nonDuplicateItems = filteredPassengers.filter(item => {
          const passengers = businessTripData.value?.fellowPassengers;
          return !passengers.includes(item.value);
        });
        return nonDuplicateItems;
      }

      return filteredPassengers;
    })

    const passengersName = (id) => {
      return store_dropdown.resultDropdownFellowPassengers.find(item => item.value === id)?.text;
    };
    // ========================================================

    onBeforeRouteLeave(async(to)=>{
      // 該事件在跳轉時執行
      const whitelist = [
        "BusinessTripList",
        "BusinessTripAdd",
        "BusinessTripView",
        "BusinessTripCancel",
      ];
      // 設置白名單，訪問以下的名稱就可以保留搜尋條件
      if (
        whitelist.indexOf(
          to.name
        ) === -1
      ) {
        // 如果不在白名單，就直接reset
        await resetEvent("businessTrip");
      }
    });

    onMounted(async () => {
      document.querySelector("body").classList.add("loading");
      store.workflowItemViewParam.workflowType = "08";
      store.workflowItemViewParam.itemId = parseInt(route.params.itemId);
      await Promise.all([
        store.actionGetWorkflowItemViewAsync(),
        store_dropdown.getDropdownCar(),
      ])
      for (let i in store.resultWorkflowItemView.info) {
        businessTripData.value[i] = store.resultWorkflowItemView.info[i];
      }
      if (store.resultWorkflowItemView.info.workflowItemId !== null) {
        store.workflowItemStepParam.workflowItemId =
          store.resultWorkflowItemView.info.workflowItemId;
        await store.actionGetWorkflowItemStepAsync();
      }

      // if (businessTripData.value.fellowPassengers.length > 0) {
      //   seqFellowPassengers.value = businessTripData.value.fellowPassengers.map(item => item);
      // }

      await updateDropdown();
      document.querySelector("body").classList.remove("loading");
    });

    const approveEvent = async () => {
      document.querySelector("body").classList.add("loading");
      const res = await applyEvent(true, route?.params?.fromWorkflow);
      workflowMessage.value = res.data.errorMessage;
      if (workflowMessage.value !== "") {
        document.querySelector("body").classList.remove("loading");
        return (remindLightBoxSwitch.value = true);
      }
      isApprove.value = true;
      lightBoxSwitch.value = true;
      document.querySelector("body").classList.remove("loading");
    };

    const rejectEvent = async () => {
      document.querySelector("body").classList.add("loading");
      await validate();
      if (errors.value.length !== 0) return;
      lightBoxSwitch.value = false;
      const res = await applyEvent(
        false,
        route?.params?.fromWorkflow,
        vee_value.value
      );
      vee_value.value = "";
      workflowMessage.value = res.data.errorMessage;
      if (workflowMessage.value !== "") {
        document.querySelector("body").classList.remove("loading");
        return (remindLightBoxSwitch.value = true);
      }
      isApprove.value = true;
      lightBoxSwitch.value = true;
      document.querySelector("body").classList.remove("loading");
    };

    return {
      store,
      store_dropdown,
      businessTripData,
      dateFactory,
      routerToWorkflowItem,
      hasRejectRemark,
      isFromWorkflow,
      approveEvent,
      rejectEvent,
      route,
      remindLightBoxSwitch,
      lightBoxSwitch,
      workflowMessage,
      LightBox,
      vee_value,
      errorMessage,
      isApprove,
      carNumber,
      schema,
      editPassengers,
      passengersLightBoxSwitch,
      addPassengersSuccess,
      onSubmit,
      onInvalidSubmit,
      seqFellowPassengers,
      dropdownFellowPassengers,
      updateDropdown,
      passengersName,
    };
  },
};
</script>
