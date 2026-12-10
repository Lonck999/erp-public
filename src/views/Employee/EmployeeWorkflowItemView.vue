<template>
  <div class="content_box">
    <UserInformation />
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
    <p class="out_title">{{ title }}</p>
    <div class="content_main mt_0 stop_eventForm">
      <div class="label_form">
        <div class="text_box fullup">
          <label class="text_main">
            <input type="text" :value="employeeData?.companyName" />
            <b class="title">公司名稱</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input type="text" :value="employeeData?.shiftTypeName" />
            <b class="title">工時制度</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input type="text" :value="employeeData?.computeLeaveTypeName" />
            <b class="title">特休請領制度</b>
          </label>
        </div>
        <div class="text_box full">
          <label class="text_main">
            <input type="text" :value="employeeData?.clocktimeName" />
            <b class="title">上班時段</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input type="text" :value="employeeData?.employeeName" />
            <b class="title">姓名</b>
          </label>
        </div>
        <div class="text_box" v-if="employeeData?.employeeEnglishName">
          <label class="text_main">
            <input type="text" :value="employeeData?.employeeEnglishName" />
            <b class="title">英文姓名</b>
          </label>
        </div>
      </div>
      <p class="moses_line"></p>
      <div class="label_form">
        <div class="department_box">
          <template
            v-for="(data, id) in employeeData?.departmentName"
            :key="id"
          >
            <div class="text_box">
              <label class="text_main">
                <input required type="text" :value="data" />
                <b class="title">
                  部門
                  <template v-if="employeeData?.departmentName?.length > 1">
                    {{ id + 1 }}
                  </template>
                </b>
              </label>
            </div>
          </template>
        </div>
        <div class="department_box">
          <div class="text_box">
            <label class="text_main">
              <input type="text" :value="employeeData?.jobTitle" />
              <b class="title">職稱</b>
            </label>
          </div>
          <div class="text_box">
            <label class="text_main">
              <input type="text" :value="employeeData?.employeeCode" />
              <b class="title">員編</b>
            </label>
          </div>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              :value="
                employeeData?.startDate
                  ? new Date(employeeData?.startDate).toLocaleDateString()
                  : ''
              "
            />
            <b class="title">到職日</b>
          </label>
        </div>
        <div class="text_box" v-if="employeeData?.endDate">
          <label class="text_main">
            <input
              type="text"
              :value="
                employeeData?.endDate
                  ? new Date(employeeData?.endDate).toLocaleDateString()
                  : ''
              "
            />
            <b class="title">離職日</b>
          </label>
        </div>
      </div>
      <p class="moses_line" v-if="employeeData?.leaderInfo"></p>
      <div class="label_form" v-if="employeeData?.leaderInfo">
        <div class="department_box">
          <div class="text_box">
            <label class="text_main">
              <input
                type="text"
                :value="employeeData?.leaderInfo.leaderCompanyName"
              />
              <b class="title">直屬主管-公司名稱</b>
            </label>
          </div>
          <template
            v-for="(data, id) in employeeData?.leaderInfo
              ?.leaderDepartmentInfos"
            :key="id"
          >
            <div class="text_box">
              <label class="text_main">
                <input required type="text" :value="data.departmentName" />
                <b class="title"> 直屬主管-部門{{ id + 1 }} </b>
              </label>
            </div>
          </template>
        </div>
        <div class="department_box">
          <div class="text_box">
            <label class="text_main">
              <input
                type="text"
                :value="employeeData?.leaderInfo.leaderEmployeeName"
              />
              <b class="title">直屬主管</b>
            </label>
          </div>
        </div>
      </div>
      <p class="moses_line"></p>
      <div class="label_form">
        <div class="text_box">
          <label class="text_main">
            <input type="text" :value="employeeData?.countryName" />
            <b class="title">國別</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              :value="
                employeeData?.employeeBirthday
                  ? new Date(
                      employeeData?.employeeBirthday
                    ).toLocaleDateString()
                  : ''
              "
            />
            <b class="title">生日</b>
          </label>
        </div>
        <div class="radio_box">
          <b class="title">性別</b>
          <div class="radio_main">
            <label>
              <input
                type="radio"
                value="男"
                required
                v-model="employeeData.gender"
              />
              <b></b>
              男
            </label>
            <label>
              <input
                type="radio"
                value="女"
                required
                v-model="employeeData.gender"
              />
              <b></b>
              女
            </label>
          </div>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input type="text" :value="employeeData?.employeePhone" />
            <b class="title">公司電話</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input type="text" :value="employeeData?.employeeCellphone" />
            <b class="title">手機</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input type="text" :value="employeeData?.employeeEmail" />
            <b class="title">E-mail</b>
          </label>
        </div>
        <div class="text_box fullup" v-if="employeeData?.employeeAddress">
          <label class="text_main">
            <input type="text" :value="employeeData?.employeeAddress" />
            <b class="title">戶籍地址</b>
          </label>
        </div>
      </div>
      <p class="moses_line"></p>
      <div class="label_form">
        <div class="text_box">
          <label class="text_main">
            <input type="text" :value="employeeData?.employeeAccount" />
            <b class="title">帳號</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input type="text" :value="employeeData?.permissionName" />
            <b class="title">權限群組</b>
          </label>
        </div>
        <div
          v-if="employeeData?.roleName?.length > 0"
          class="select_box multiple_box flow_role focus"
        >
          <label class="select_main">
            <select required class="multiple_select">
              <option value="" selected>請選擇</option>
            </select>
            <b class="title">簽核角色</b>
            <Svg name="arrow_b"></Svg>
            <div class="multiple">
              <p
                v-for="(multiple, id) in employeeData?.roleName"
                :key="id"
                class="stop_event"
              >
                {{ multiple }}
              </p>
            </div>
          </label>
        </div>
        <div class="radio_box">
          <b class="title">打卡</b>
          <div class="radio_main">
            <label>
              <input
                type="radio"
                :value="false"
                required
                v-model="employeeData.isFreeClock"
              />
              <b></b>
              是
            </label>
            <label>
              <input
                type="radio"
                :value="true"
                required
                v-model="employeeData.isFreeClock"
              />
              <b></b>
              否
            </label>
          </div>
        </div>
      </div>
      <!-- <p class="moses_line"></p>
      <div class="normal_form">
        <div class="file_area c3">
          <div class="file_out">
            <div class="file_box">
              <div class="file_main">
                <p class="name">*Offer Letter</p>
                <div>
                  <label>
                    <input
                      name="fileA"
                      type="file"
                      accept=".jpg, .jpeg, .png, .pdf"
                    />
                    <a
                      :href="storeGet?.offerLetterFile"
                      target="_blank"
                      class="useImg event_all"
                      v-if="storeGet?.offerLetterFile && storeGetFilaA != 'pdf'"
                    >
                      <img :src="storeGet?.offerLetterFile" />
                    </a>
                    <a
                      :href="storeGet?.offerLetterFile"
                      target="_blank"
                      class="usePdf event_all"
                      v-if="storeGet?.offerLetterFile && storeGetFilaA == 'pdf'"
                    >
                      <img src="@/assets/img/icon/ic_pdf.svg" />
                      點擊可預覽下載
                    </a>
                  </label>
                </div>
              </div>
            </div>
          </div>
          <div class="file_out">
            <div class="file_box">
              <div class="file_main">
                <p class="name">*身分證-正面</p>
                <div>
                  <label>
                    <input
                      name="fileB"
                      type="file"
                      accept="image/jpg, image/jpeg, image/png"
                    />
                    <a
                      :href="storeGet?.identityFrontFile"
                      target="_blank"
                      class="useImg event_all"
                      v-if="storeGet?.identityFrontFile"
                    >
                      <img :src="storeGet?.identityFrontFile" />
                    </a>
                  </label>
                </div>
              </div>
            </div>
          </div>
          <div class="file_out">
            <div class="file_box">
              <div class="file_main">
                <p class="name">*身分證-反面</p>
                <div>
                  <label>
                    <input
                      name="fileC"
                      type="file"
                      accept="image/jpg, image/jpeg, image/png"
                    />
                    <a
                      :href="storeGet?.identityBackFile"
                      target="_blank"
                      class="useImg event_all"
                      v-if="storeGet?.identityBackFile"
                    >
                      <img :src="storeGet?.identityBackFile" />
                    </a>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div> -->
    </div>
    <template
      v-if="store.resultWorkflowItemView?.info?.workflowItemId !== null"
    >
      <p class="out_title">簽核進度</p>
      <div class="flow_table_box scroll">
        <table>
          <thead>
            <tr>
              <th v-if="!isEdit" class="status"></th>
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
                v-if="!isEdit"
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
              <template
                v-if="
                  workflowItemData.isWorkflowItem &&
                  workflowItemData.workflowItemIndex === id &&
                  isEdit
                "
              >
                <td class="nowrap tc radio_flow">
                  <div class="radio_box">
                    <div class="radio_main">
                      <label class="inside_green">
                        <input
                          type="radio"
                          :value="true"
                          :name="'radio_' + id"
                          :id="id"
                          v-model="workflowItemData.isApprove"
                          @click="workflowItemData.rejectRemark = null"
                        />
                        <b></b>
                        同意
                      </label>
                      <label class="inside_red">
                        <input
                          type="radio"
                          :value="false"
                          :name="'radio_' + id"
                          :id="id"
                          v-model="workflowItemData.isApprove"
                        />
                        <b></b>
                        駁回
                      </label>
                    </div>
                  </div>
                </td>
              </template>
              <template v-else>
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
              </template>
              <!-- <template v-if="hasRejectRemark">
                <td class="reason" v-if="hasRejectRemark">
                  {{ data.rejectRemark }}
                </td>
              </template>
              <template v-else>
                <td
                  class="text_reason"
                  v-if="
                    workflowItemData.isWorkflowItem &&
                    workflowItemData.workflowItemIndex === id &&
                    isEdit
                  "
                >
                  <div
                    class="text_box"
                    :class="{ disabled: workflowItemData.isApprove !== false }"
                  >
                    <label class="text_main">
                      <input
                        type="text"
                        required
                        v-model.trim="workflowItemData.rejectRemark"
                      />
                      <b class="title">請填寫駁回原因</b>
                    </label>
                  </div>
                </td>
                <td v-else-if="workflowItemData.isWorkflowItem && isEdit"></td>
              </template> -->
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
            workFlowType: '04',
            companyId:3
          },
        }"
        class="btn gray l_size"
      >
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </router-link> -->
      <!-- <router-link
        :to="{
          name: 'CompensateList',
        }"
        class="btn gray l_size"
      >
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </router-link> -->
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
import { dateFactory, applyEvent, resetEvent } from "@/assets/js/common.js";
import { useStoreWorkflowItem } from "@/store/workflowItem";
import { routeInfo } from "@/assets/js/common";
import LightBox from "@/components/LightBox.vue";
import { useField } from "vee-validate";
import * as Yup from "yup";

export default {
  props: {
    title: String,
  },
  components: {
    UserInformation,
    Svg,
    LightBox,
  },
  setup() {
    const store = useStoreWorkflowItem();
    const route = useRoute();
    const router = useRouter();
    const employeeData = ref({});
    const routerToWorkflowItem = computed(
      () =>
        router.options.history.state.back.split("/")[1] === "WorkflowItemList"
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
    const isEdit = computed(() => route.name === "EmployeeWorkflowItemEdit");
    const workflowItemData = ref({
      isWorkflowItem: false,
      workflowItemIndex: 0,
      isApprove: null,
      rejectRemark: "",
    });

    /* ======== 0418檔案上傳相關 ========= */
    const storeGet = ref();
    const storeGetFilaA = ref();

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

    onMounted(async () => {
      document.querySelector("body").classList.add("loading");
      store.workflowItemViewParam.workflowType = "10";
      store.workflowItemViewParam.itemId = parseInt(route.params.applyId);
      await store.actionGetWorkflowItemViewAsync();

      for (let i in store.resultWorkflowItemView.info) {
        if (i === "departmentName") {
          employeeData.value[i] =
            store.resultWorkflowItemView.info[i].reverse();
        } else if (i === "leaderInfo") {
          if (store.resultWorkflowItemView.info[i]) {
            store.resultWorkflowItemView.info[
              i
            ].leaderDepartmentInfos.reverse();
          }
        } else {
          employeeData.value[i] = store.resultWorkflowItemView.info[i];
        }
      }

      if (route.params.itemId !== null) {
        store.workflowItemStepParam.workflowItemId = parseInt(
          route.params.itemId
        );
        await store.actionGetWorkflowItemStepAsync();
      }

      if (isEdit) {
        store.getWorkflowItemWaitParams.workflowType = "10";
        await store.getWorkflowItemWait();
        const res = store.resultWorkflowItemWait.infos.find(
          (item) => item.employeeApplyId === parseInt(route.params.applyId)
        );
        workflowItemData.value.isWorkflowItem = !!res;
        workflowItemData.value.workflowItemIndex =
          store.resultWorkflowItemStep.infos.findIndex(
            (item) => item.employeeId === null
          );
      }

      // storeGet.value = store.resultWorkflowItemView.info;
      // storeGetFilaA.value =
      //   storeGet.value?.offerLetterFile.split(".")[
      //     storeGet.value?.offerLetterFile.split(".").length - 1
      //   ];
      document.querySelector("body").classList.remove("loading");
    });

    const submitEvent = async () => {
      const result = store.resultWorkflowItemWait.infos.find(
        (item) => item.employeeApplyId === parseInt(route.params.applyId)
      );
      if (workflowItemData.value.isApprove) {
        store.param_approveWorkflowItem.workflowItemDetailId.push(
          result.workflowItemDetailId
        );
        const res = await store.postApproveWorkflowItem();
        if (res.data.errorMessage) {
          store.resultErrorMessage = res.data.errorMessage;
          remindLightBoxSwitch.value = true;
        } else {
          router.push({ name: "EmployeeList" });
        }
      } else {
        store.param_rejectWorkflowItem.workflowItemDetailId.push(
          result.workflowItemDetailId
        );
        store.param_rejectWorkflowItem.rejectRemark =
          workflowItemData.value.rejectRemark;
        const res = await store.postRejectWorkflowItem();
        if (res.data.errorMessage) {
          store.resultErrorMessage = res.data.errorMessage;
          remindLightBoxSwitch.value = true;
        } else {
          router.push({ name: "EmployeeList" });
        }
      }
    };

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
      employeeData,
      store,
      dateFactory,
      routerToWorkflowItem,
      hasRejectRemark,
      isEdit,
      workflowItemData,
      remindLightBoxSwitch,
      storeGet,
      storeGetFilaA,
      route,
      submitEvent,
      isFromWorkflow,
      approveEvent,
      rejectEvent,
      lightBoxSwitch,
      workflowMessage,
      LightBox,
      vee_value,
      errorMessage,
      isApprove,
    };
  },
};
</script>
