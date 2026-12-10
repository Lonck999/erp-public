<script setup>
import ShowSvg from "@/components/ShowSvg.vue";
import UserInformation from "@/components/UserInformation.vue";
import { ref, onMounted, onUnmounted } from "vue";
import { computed } from "@vue/reactivity";
// 3rd party plugin

import "@vuepic/vue-datepicker/src/VueDatePicker/style/main.scss";
import dayjs from "dayjs";
import { format, dateFactory } from "@/assets/js/common.js";
import { useStoreMeeting } from "@/store/meeting";
import { useStoreDropdowns } from "@/store/dropdowns";
import { useRouter, useRoute } from "vue-router";
import { storeToRefs } from "pinia";

defineProps({ title: String });

// data
let userData = ref(null);

const router = useRouter();
const route = useRoute();

// 是否為註銷流程檢視頁
const cancelView = ref(false);

// store
const store = useStoreMeeting();
const { resultMeeting, resultMeetingCancelApplyDetail: resultCancel } = storeToRefs(store);
const { actionGetMeeting, actionGetCancelMeeting } = store;

const storeDropdowns = useStoreDropdowns();
const { resultDropdownMeetingRoomRentPurpose: dd_rentPurpose } = storeToRefs(storeDropdowns);
const { actionGetDropdownMeetingRoomRentPurposeAsync } = storeDropdowns;

onUnmounted(() => {
	// 該事件在跳轉時執行
	const whitelist = ["MeetingList", "MeetingAdd", "MeetingView", "MeetingInsetList"];
	// 設置白名單，訪問以下的名稱就可以保留搜尋條件
	if (
		whitelist.indexOf(router.options.history.state.current.split("/")[1]) === -1
	) {
		sessionStorage.removeItem("storeData");
		// 跳轉到非白名單的頁面，移除儲存的搜尋條件
	}
});

onMounted(async () => {
	document.querySelector("body").classList.add("loading");
	userData.value = JSON.parse(localStorage.getItem("erpUserInfo"));

	Promise.all([
		await actionGetMeeting(parseInt(route.params.itemId)),
		await actionGetDropdownMeetingRoomRentPurposeAsync(),
	]);
	
	if (route.params?.cancelId) {
		await actionGetCancelMeeting(parseInt(route.params.cancelId));
		cancelView.value = true;
	}

	document.querySelector("body").classList.remove("loading");
});

// date format handle
const startDate = computed(() => dayjs(resultMeeting.value.rentStartTime).format("YYYY/MM/DD"))
const startTime = computed(() => dayjs(resultMeeting.value.rentStartTime).format("HH:mm"))
const endTime = computed(() => dayjs(resultMeeting.value.rentEndTime).format("HH:mm"))

</script>

<template>
	<div class="content_box">
		<UserInformation />

		<p class="out_title">{{ title }}</p>

    <template v-if="cancelView">
      <div class="content_main mt_0">
        <div class="label_form disabledShow">
          <!-- 申請人 -->
          <div class="row_type">
            <div class="row_title d_rwd_none">註銷原因</div>
            <div class="row_content">
              <div class="textarea_box full">
                <label>
                  <textarea
                    cols="30"
                    rows="10"
                    :value="resultCancel?.cancelRemark"
                  ></textarea>
                  <b class="title">註銷原因</b>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>

		<template
      v-if="cancelView"
    >
      <p class="out_title">註銷簽核進度</p>
      <div class="flow_table_box">
        <table>
          <thead>
            <tr>
              <th class="status"></th>
              <th class="nowrap">簽核角色</th>
              <th class="nowrap">簽核者</th>
              <th class="tc">簽核時間</th>
              <th class="nowrap tc flow">簽核</th>
              <th v-if="!resultCancel.isApprove">駁回原因</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(data, id) in resultCancel.rentWorkflowItemDetails"
              :key="data.rentWorkflowItemDetailId"
            >
              <td
                class="status"
                :class="
                  data.isApprove !== null
                    ? 'computed'
                    : resultCancel.rentWorkflowItemDetails[id - 1]?.isApprove ===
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
              <td class="reason" v-if="!resultCancel.isApprove">
                {{ data.rejectRemark ? data.rejectRemark : "" }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>

		<div
			class="content_main stop_event_row_content"
			id="meeting_form"
			name="meeting_form"
		>
			<div class="label_form ">

				<!-- 租借人 -->
				<div class="row_type" :class="{ disabledShow: cancelView}" v-if="cancelView">
					<div class="row_title d_rwd_none">申請人</div>
					<div class="row_content c3">
						<div class="text_box">
							<label class="text_main">
								<input
									type="text"
									name="meetingStartTime"
									v-model="resultMeeting.applyName"
								/>
								<b class="title focus">申請人</b>
							</label>
						</div>
					</div>
				</div>
				<!-- 開始租借 -->
				<div class="row_type">
					<div class="row_title d_rwd_none">租借日期</div>
					<div class="row_content c3">
						<div class="text_box">
							<label class="text_main">
								<input
									type="text"
									name="meetingStartDate"
									v-model="startDate"
									/>
								<b class="title focus">租借日期</b>
							</label>
						</div>
					</div>
				</div>

				<!-- 結束租借 -->
				<div class="row_type">
					<div class="row_title d_rwd_none">租借時間</div>
					<div class="row_content c3">
						<div class="text_box">
							<label class="text_main">
								<input
									type="text"
									name="meetingStartTime"
									v-model="startTime"
								/>
								<b class="title focus">開始時間</b>
							</label>
						</div>
						<div class="text_box">
							<label class="text_main has_date">
								<input
									type="text"
									name="meetingEndTime"
									v-model="endTime"
								/>
								<b class="title focus">結束時間</b>
							</label>
						</div>
					</div>
				</div>

				<!-- 會議室 -->
				<div class="row_type">
					<div class="row_title d_rwd_none">會議室</div>
					<div class="row_content c3 break gap_small">
						<div class="select_box">
							<label class="select_main">
								<input
									type="text"
									name="meetingRoomName"
									v-model="resultMeeting.meetingRoomName"
								/>
							</label>
						</div>
					</div>
				</div>

				<div class="row_type radio_box">
					<div class="row_title">租借目的</div>
          <div class="row_content">
            <div class="radio_box">
              <div class="radio_main">
                <label v-for="(data, id) in dd_rentPurpose.infos" :key="id">
                  <input
                    type="radio"
                    :value="data.value"
                    name="rentPurpose"
                    v-model="resultMeeting.rentPurpose"
                  />
                  <b></b>
                  {{ data.text }}
                </label>
              </div>
            </div>
          </div>
				</div>

				<!-- 備註 -->
				<div class="row_type" :class="{ disabledShow: cancelView}">
					<div class="row_title d_rwd_none">{{ cancelView ? "申請說明" : "備註" }}</div>

					<div class="row_content">
						<div class="textarea_box full">
							<label>
								<textarea
									as="textarea"
									cols="30"
									rows="10"
									v-model="resultMeeting.applyRemark"
									maxlength="200"
								></textarea>
								<b class="title">{{ cancelView ? "申請說明" : "備註" }}</b>
								<span class="textCount">
									{{ resultMeeting.applyRemark.length }} / 200
								</span>
							</label>
						</div>
					</div>
				</div>
			</div>
		</div>

		<template
      v-if="resultMeeting.rentWorkflowItemDetails &&
			!cancelView"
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
              <th v-if="!resultMeeting.isApprove">駁回原因</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(data, id) in resultMeeting.rentWorkflowItemDetails"
              :key="data.rentWorkflowItemDetailId"
            >
              <td
                class="status"
                :class="
                  data.isApprove !== null
                    ? 'computed'
                    : resultMeeting.rentWorkflowItemDetails[id - 1]?.isApprove ===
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
              <td class="reason" v-if="!resultMeeting.isApprove">
                {{ data.rejectRemark ? data.rejectRemark : "" }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>

		<div class="btn_box jcc">
			<!-- <router-link
				:to="{
					name: 'MeetingList',
				}"
				class="btn gray l_size"
			>
				<img src="@/assets/img/icon/turn-back.svg" />
				返回列表
			</router-link> -->
      <a
        href="javascript:;"
        class="btn gray l_size"
        @click="$router.go(-1)"
      >
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </a>
		</div>
	</div>
</template>
