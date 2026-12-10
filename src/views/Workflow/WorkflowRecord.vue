<template>
	<div class="content_box">
		<UserInformation />
		<LightBox
			:lightBoxSwitch="lightBoxSwitch"
			:large="false"
			:showCloseBtn="true"
			@closeLightBox="lightBoxSwitch = false"
		>
			<p class="light_box_title">簽核進度</p>
			<template
				v-if="store.resultWorkflowItemView?.info?.workflowItemId !== null"
			>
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
											: store.resultWorkflowItemStep.infos[id - 1]
													?.isApprove === true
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
		</LightBox>
    <LightBox
			:lightBoxSwitch="lightBoxSwitch2"
			:large="false"
			:showCloseBtn="true"
			@closeLightBox="lightBoxSwitch2 = false"
		>
			<p class="light_box_title">簽核進度</p>
			<template
				v-if="currentRentItem?.rentWorkflowItemDetails.length > 0"
			>
				<div class="flow_table_box">
					<table>
						<thead>
							<tr>
								<th class="status"></th>
								<th class="nowrap">簽核角色</th>
								<th class="nowrap">簽核者</th>
								<th class="tc">簽核時間</th>
								<th class="nowrap tc flow">簽核</th>
								<th v-if="currentRentItem.rejectRemark">駁回原因</th>
							</tr>
						</thead>
						<tbody>
							<tr
								v-for="(data, id) in currentRentItem?.rentWorkflowItemDetails"
								:key="id"
							>
								<td
									class="status"
									:class="
										data.isCurrentRole
											? data.isApprove !== null ? 'computed'
												: id === 0 ? 'none' : 'edit'
											: data.isApprove !== null ? 'computed' : 'none'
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
								<td class="reason" v-if="currentRentItem?.rejectRemark">
									{{ data.rejectRemark }}
								</td>
							</tr>
						</tbody>
					</table>
				</div>
			</template>
		</LightBox>
		<p class="out_title">{{ title }}</p>
		<div class="tool_box many_box">
			<div class="search_box">
				<div class="text_box has_icon date">
					<label class="text_main">
						<Datepicker
							class="date_picker_fit"
							:class="{ haveVal: date.start }"
							week-start="0"
							locale="zh-TW"
							hideOffsetDates
							autoApply
							showNowButton
							nowButtonLabel="TODAY"
							:clearable="true"
							:enableTimePicker="false"
							:format="format"
							v-model="date.start"
							@update:model-value="searchEvent"
						>
							<template #input-icon>
								<Svg name="date"></Svg>
							</template>
						</Datepicker>
						<b class="title" :class="{ focus: date.start }">開始時間</b>
					</label>
				</div>

				<div class="text_box has_icon date">
					<label class="text_main">
						<Datepicker
							class="date_picker_fit"
							:class="{ haveVal: date.end }"
							locale="zh-TW"
							week-start="0"
							hideOffsetDates
							autoApply
							showNowButton
							nowButtonLabel="TODAY"
							:clearable="true"
							:enableTimePicker="false"
							:format="format"
							v-model="date.end"
							:minDate="date.start"
							@update:model-value="searchEvent"
						>
							<template #input-icon>
								<Svg name="date"></Svg>
							</template>
						</Datepicker>
						<b class="title" :class="{ focus: date.end }">結束時間</b>
					</label>
				</div>
				<div class="select_box l_size mobile_50">
					<label class="select_main">
						<select
							required
							@change="searchEvent"
							v-model="workflowType"
						>
							<option :value="null">全部</option>
							<template
								v-for="(data, id) in storeWorkflow.resultWorkflow.infos"
								key="id"
							>
								<option
									:value="data.workflowType"
									:class="{ d_real_none: data.workflowType === '10' }"
								>
									{{ data.workflowTypeName }}
								</option>
							</template>
						</select>
						<b class="title">申請類別</b>
						<Svg name="arrow_b"></Svg>
					</label>
				</div>
				<!-- <div class="select_box l_size">
          <label class="select_main">
            <select
              required
              @change="searchEvent"
              v-model="store.applyRecordListParam.isComfirm"
            >
              <option :value="null">全部</option>
              <option :value="false">簽核中</option>
              <option :value="true">簽核完成</option>
            </select>
            <b class="title">簽核狀態</b>
            <Svg name="arrow_b"></Svg>
          </label>
        </div> -->
				<div class="select_box l_size mobile_50">
					<label class="select_main">
						<select required v-model="customizeCondition">
							<option :value="3">全部</option>
							<option :value="0">完成簽核</option>
							<option :value="1">簽核中</option>
							<option :value="2">駁回</option>
						</select>
						<b class="title">簽核狀態 </b>
						<Svg name="arrow_b"></Svg>
					</label>
				</div>
			</div>
		</div>
		<div
			class="table_box scroll w_80"
			:class="{ noDataTable: message?.length < 1 }"
		>
			<table>
				<thead>
					<tr>
						<th class="w_100 tc">
							<span> 簽核時間 </span>
						</th>
						<th>
							<span> 簽核角色 </span>
						</th>
						<th class="w_120 tc">
							<span> 申請類別 </span>
						</th>
						<th class="w_100 tc">
							<span> 申請日期 </span>
						</th>
						<th class="w_120 tc">
							<span> 開始時間 </span>
						</th>
						<th class="w_120 tc">
							<span> 結束時間 </span>
						</th>
						<th class="w_120 tc">
							<span> 合計時數 </span>
						</th>
						<th class="w_100">
							<span> 簽核狀態 </span>
						</th>
						<th class="w_100p">
							<span> 駁回原因 </span>
						</th>
						<th class="from_tools" v-if="routeLimit?.isRead">
							<span>操作</span>
						</th>
					</tr>
				</thead>
				<tbody>
					<tr v-for="(data, id) in message">
						<template
							v-if="
								customizeCondition === 3 || customizeCondition === data.schedule
							"
						>
							<td data-name="簽核時間" class="tc">{{ data.confirmDate }}</td>
							<td data-name="簽核角色">{{ data.flowRoldName }}</td>
							<td data-name="申請類別" class="tc showWorkflowType">
								<span
									class="tag forRecord"
									:class="{
										A: data.workflowType == '04', // 補卡
										B: data.workflowType == '05' || data.workflowType == '12', // 加班
										C: data.workflowType == '07' || data.workflowType == '11', // 請假
										D: data.workflowType == '08' || data.workflowType == '13', // 外出
										E: data.workflowType == '09', // 排休
                    F: data.workflowType == '14', // 出借車
                    G: data.workflowType == '15', // 歸還車
                    H: data.workflowType == '16', // 出借會議室
                    I: data.workflowType == '17', // 出借車駐銷
                    J: data.workflowType == '18', // 出借會議室駐銷
									}"
									>{{ data.workflowTypeName
									}}<template v-if="data.workflowType === '04'"
										>/{{ data.remark }}</template
									></span
								>
							</td>
							<td data-name="申請日期" class="tc">
								{{ data.applyCreateDate }}
							</td>

							<td data-name="開始時間" class="tc">
								{{ data.workflowType === "15" ? data.dropOffTime : data.applyStartDate }}
							</td>
							<td data-name="結束時間" class="tc">
								{{
									data.workflowType === "15"
										? data.dropOffTime
										: data.workflowType === "04"
											? data.applyStartDate
											: data.applyEndDate
								}}
							</td>
							<td data-name="合計時數" class="tc">
								{{ data.totalHours }}
								<template v-if="data.totalHours === null">-</template>
							</td>
							<!-- <td data-name="合計時數" class="tc">{{ data.totalHours }}</td> -->
							<!-- <td data-name="申請說明">{{ data.remark }}</td> -->
							<td data-name="簽核狀態" class="tc">
								<div
									class="schedule forRecord"
									:class="{
										f: data.schedule == 0,
										n: data.schedule == 2,
									}"
								>
									<p>
										<template v-if="data.schedule == 0">完成簽核</template>
										<template v-else-if="data.schedule == 1">簽核中</template>
										<template v-else-if="data.schedule == 2">駁回</template>
                    <template v-else>{{data.schedule}}</template>
									</p>
								</div>
							</td>
							<td data-name="駁回原因">
								{{ data.rejectRemark }}
								<template v-if="!data.rejectRemark"
									><p class="tc">-</p></template
								>
							</td>

							<td
								class="from_tools"
								:class="`c${amount_list[id]}`"
								v-if="routeLimit?.isRead"
							>
								<div class="from_tools_box free_amount" ref="free_amount">
									<a
										href="javascript:;"
										@click="showWokFlowItemData(data)"
										class="td_green"
									>
										<Svg name="detail"></Svg>
										檢視
									</a>
								</div>
							</td>
						</template>
					</tr>
				</tbody>
			</table>
		</div>
		<div
			v-if="
				message?.length <= 0 ||
				(customizeCondition !== 3 &&
					!message?.find((item) => item.schedule === customizeCondition))
			"
			class="noDataText"
		></div>
	</div>
</template>

<script>
import { ref, computed, onMounted } from "vue";
import UserInformation from "@/components/UserInformation.vue";
import Svg from "@/components/ShowSvg.vue";
import { routeInfo } from "@/assets/js/common";
import { format, dateFactory } from "@/assets/js/common.js";
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/src/VueDatePicker/style/main.scss";
import { useStoreWorkflowItem } from "@/store/workflowItem";
import { useStoreWorkflow } from "@/store/workflow";
import LightBox from "@/components/LightBox.vue";
import { useRoute } from "vue-router";
import dayjs, { Dayjs } from "dayjs";

export default {
	props: {
		title: String,
	},
	components: { UserInformation, Svg, Datepicker, LightBox },
	setup() {
		const erpUserInfo = ref(null);
		const store = useStoreWorkflowItem();
		const storeWorkflowItem = useStoreWorkflowItem();
		const storeWorkflow = useStoreWorkflow();
		const message = ref([]);
		const free_amount = ref();
		const amount_list = ref([]);
		const date = ref({
			start: "",
			end: "",
		});
		const lightBoxSwitch = ref(false);
		const lightBoxSwitch2 = ref(false);

		const routeLimit = computed(() =>
			routeInfo.value.find((item) => item.menuName === "WorkflowItemList")
		);
		const hasRejectRemark = computed(() =>
			store.resultWorkflowItemStep.infos.find((item) => item.rejectRemark)
		);
		const customizeCondition = ref(3);
		const route = useRoute();
		const workflowType = ref(null);
    const currentRentItem = ref(null);

		onMounted(async () => {
			document.querySelector("body").classList.add("loading");
			erpUserInfo.value = JSON.parse(localStorage.getItem("erpUserInfo"));
			store.$reset();
			storeWorkflow.$reset();
			storeWorkflow.workflowParam.companyId = erpUserInfo.value.companyId;
			if (route.params.workflowType !== "00") {
				workflowType.value = route.params.workflowType;
			}
			await render();
			// await storeWorkflow.actionGetWorkflowAsync();
			await storeWorkflow.actionGetWorkflowAsync("all");
			countFreeAmount(free_amount.value, amount_list.value);
			document.querySelector("body").classList.remove("loading");
		});

		const render = async () => {
      message.value = [];

      // 當編號為4~13(差勤)
      if (workflowType.value !== null &&
      Number(workflowType.value) >= 4 &&
      Number(workflowType.value) < 14) {

        store.applyRecordListParam.workflowType = workflowType.value;
        await store.actionGetApplyRecordListAsync();
        // 灌資料的動作獨立出來，看起來比較精簡
        const pushData = (item, data) => {

					// 找出訊息的最後更新時間
					const findLastUpdated = (msg) => {
						const res = msg.workflowConfirms.filter(wf => wf.confirmDate)
						// 回傳最後簽核時間
						if (res?.length > 0) {
							return res.reverse()[0].confirmDate
						} else {
							// 還沒簽核就回傳申請時間
							return msg.applyCreateDate
						}
					}

          message.value.push({
            workflowCancelId: item.workflowCancelId,
            workflowItemId: item.workflowItemId,
            remark: item.remark,
            applyCreateDate: item.applyCreateDate
              ? dateFactory.dateFormatWithZero(new Date(item.applyCreateDate))
              : "-",
            applyStartDate: judgeApplyDate(
              item.applyStartDate,
              item.workflowType,
              item.isUseShiftDate
            ),
            applyEndDate: judgeApplyDate(
              item.applyEndDate,
              item.workflowType,
              item.isUseShiftDate
            ),
            workflowType: item.workflowType,
            workflowTypeName: item.workflowTypeName,
            confirmDate: data.confirmDate
              ? dateFactory.dateFormatWithZero(new Date(data.confirmDate))
              : "-",
            flowRoldName: data.flowRoldName,
            totalHours: item.workflowType === "08" ? "" : item.totalHours,
            rejectRemark: data.rejectRemark,
            schedule:
              data.isApprove === true ? 0 : data.isApprove === false ? 2 : 1,
						lastUpdated: findLastUpdated(item),
          });
        };

        store.resultApplyRecordList.infos.forEach((item) => {
          if (item.workflowType !== "10") {
            // 帳號簽核的資料不需要
            item.workflowConfirms.forEach((workflowItem, index) => {
              if (workflowItem.isNext) {
                // 後端給的判斷，選出最後一筆
                if (item.isApprove === false) {
                  // 駁回的資料比較特別，需要額外去抓
                  const rejectData = item.workflowConfirms.find(
                    (item) => item.isApprove === false
                  );
                  pushData(item, rejectData);
                } else {
                  // 簽核中或是完成簽核，直接灌原本篩出來的資料就好
                  pushData(item, workflowItem);
                }
              }
            });
          }
        });

				// 排序(照最後更新時間)
				message.value.sort((a, b) => new Date(b.lastUpdated) - new Date(a.lastUpdated))
      }
      // 當編號為14~18(租借)
      else if (workflowType.value !== null &&
      Number(workflowType.value) >= 14 &&
      Number(workflowType.value) < 19) {
        storeWorkflowItem.rentApplyRecordListParam.workflowType = workflowType.value;
        await storeWorkflowItem.actionGetRentApplyRecordListAsync();
        // 迭代 灌租借資料用
        const pushRentData = (item) => {
          
          // 自訂標籤名稱
          const customTypeName = (item) => {
            switch (item.workflowType) {
              case "14":
                return "租借/借車";
              case "15":
                return "租借/還車";
              case "16":
                return "租借/會議室";
              case "17":
                return "註銷/借車";
              case "18":
                return "註銷/會議室";
              default:
                return item.workflowTypeName;
            }
          };
          
					// 找出訊息的最後更新時間
					const findLastUpdated = (msg) => {
						const res = msg.rentWorkflowItemDetails.filter(wf => wf.workflowDate)
						// 回傳最後簽核時間
						if (res?.length > 0) {
							return res.reverse()[0].workflowDate
						} else {
							// 還沒簽核就回傳申請時間
							return msg.applyDate
						}
					}

          // 灌資料(租借)
          message.value.push({
            confirmDate:
              item.rentWorkflowItemDetails.find(
                (wf) => wf.isCurrentRole === true
              ).workflowDate === null
                ? "-"
                : dayjs(
                    item.rentWorkflowItemDetails.find(
                      (wf) => wf.isCurrentRole === true
                    ).workflowDate
                ).format("YYYY/MM/DD"),
            flowRoldName: item.rentWorkflowItemDetails.find(
              (wf) => wf.isCurrentRole === true
            ).flowRoleName,
            workflowType: item.workflowType,
            workflowTypeName: customTypeName(item),
            workflowTypeNameInfo: `${dayjs(item.rentStartTime).format(
              "YYYY/MM/DD"
            )}~${dayjs(item.rentEndTime).format("YYYY/MM/DD")}`,
            applyStartDate: dayjs(item.rentStartTime).format("YYYY/MM/DD HH:mm"),
            applyEndDate: dayjs(item.rentEndTime).format("YYYY/MM/DD HH:mm"),
            schedule: item.applyStatusName === '同意' ? 0 : item.applyStatusName === '駁回' ? 2 : 1,
            applyCreateDate: dayjs(item.applyDate).format("YYYY/MM/DD"),
            totalHours: item.rentStartTime ? dayjs(item.rentEndTime).diff(dayjs(item.rentStartTime), 'hour') : null,
            rejectRemark: item.rejectRemark,
            rentWorkflowItemDetails: item.rentWorkflowItemDetails,
						dropOffTime: item?.dropOffTime ? dayjs(item.dropOffTime).format("YYYY/MM/DD HH:mm") : null,
						lastUpdated: findLastUpdated(item),
          });

        }

        storeWorkflowItem.resultRentApplyRecordList.infos.forEach((item) => {
          pushRentData(item);
        });

        // 排序(照最後更新時間)
        message.value.sort((a, b) => new Date(b.lastUpdated) - new Date(a.lastUpdated))
      }
      // 其餘一律默認顯示全部
      else {
        workflowType.value = null;
        store.applyRecordListParam.workflowType = workflowType.value;
        storeWorkflowItem.rentApplyRecordListParam.workflowType = workflowType.value;
        await store.actionGetApplyRecordListAsync();
        await storeWorkflowItem.actionGetRentApplyRecordListAsync();
        
				// 迭代 灌差勤資料用
        const pushData = (item, data) => {

					// 找出訊息的最後更新時間
					const findLastUpdated = (msg) => {
						const res = msg.workflowConfirms.filter(wf => wf.confirmDate)
						// 回傳最後簽核時間
						if (res?.length > 0) {
							return res.reverse()[0].confirmDate
						} else {
							// 還沒簽核就回傳申請時間
							return msg.applyCreateDate
						}
					}

          message.value.push({
            workflowCancelId: item.workflowCancelId,
            workflowItemId: item.workflowItemId,
            remark: item.remark,
            applyCreateDate: item.applyCreateDate
              ? dateFactory.dateFormatWithZero(new Date(item.applyCreateDate))
              : "-",
            applyStartDate: judgeApplyDate(
              item.applyStartDate,
              item.workflowType,
              item.isUseShiftDate
            ),
            applyEndDate: judgeApplyDate(
              item.applyEndDate,
              item.workflowType,
              item.isUseShiftDate
            ),
            workflowType: item.workflowType,
            workflowTypeName: item.workflowTypeName,
            confirmDate: data.confirmDate
              ? dateFactory.dateFormatWithZero(new Date(data.confirmDate))
              : "-",
            flowRoldName: data.flowRoldName,
            totalHours: item.workflowType === "08" ? "" : item.totalHours,
            rejectRemark: data.rejectRemark,
            schedule:
              data.isApprove === true ? 0 : data.isApprove === false ? 2 : 1,
						lastUpdated: findLastUpdated(item),
          });
        };
        store.resultApplyRecordList.infos.forEach((item) => {
          if (item.workflowType !== "10") {
            // 帳號簽核的資料不需要
            item.workflowConfirms.forEach((workflowItem, index) => {
              if (workflowItem.isNext) {
                // 後端給的判斷，選出最後一筆
                if (item.isApprove === false) {
                  // 駁回的資料比較特別，需要額外去抓
                  const rejectData = item.workflowConfirms.find(
                    (item) => item.isApprove === false
                  );
                  pushData(item, rejectData);
                } else {
                  // 簽核中或是完成簽核，直接灌原本篩出來的資料就好
                  pushData(item, workflowItem);
                }
              }
            });
          }
        });
        // 迭代 灌租借資料用
        const pushRentData = (item) => {
          
          // 自訂標籤名稱
          const customTypeName = (item) => {
            switch (item.workflowType) {
              case "14":
                return "租借/借車";
              case "15":
                return "租借/還車";
              case "16":
                return "租借/會議室";
              case "17":
                return "註銷/借車";
              case "18":
                return "註銷/會議室";
              default:
                return item.workflowTypeName;
            }
          };
          
					// 找出訊息的最後更新時間
					const findLastUpdated = (msg) => {
						const res = msg.rentWorkflowItemDetails.filter(wf => wf.workflowDate)
						// 回傳最後簽核時間
						if (res?.length > 0) {
							return res.reverse()[0].workflowDate
						} else {
							// 還沒簽核就回傳申請時間
							return msg.applyDate
						}
					}

          // 灌資料(租借)
          message.value.push({
            confirmDate:
              item.rentWorkflowItemDetails.find(
                (wf) => wf.isCurrentRole === true
              ).workflowDate === null
                ? "-"
                : dayjs(
                    item.rentWorkflowItemDetails.find(
                      (wf) => wf.isCurrentRole === true
                    ).workflowDate
                ).format("YYYY/MM/DD"),
            flowRoldName: item.rentWorkflowItemDetails.find(
              (wf) => wf.isCurrentRole === true
            ).flowRoleName,
            workflowType: item.workflowType,
            workflowTypeName: customTypeName(item),
            workflowTypeNameInfo: `${dayjs(item.rentStartTime).format(
              "YYYY/MM/DD"
            )}~${dayjs(item.rentEndTime).format("YYYY/MM/DD")}`,
            applyStartDate: dayjs(item.rentStartTime).format("YYYY/MM/DD HH:mm"),
            applyEndDate: dayjs(item.rentEndTime).format("YYYY/MM/DD HH:mm"),
            schedule: item.applyStatusName === '同意' ? 0 : item.applyStatusName === '駁回' ? 2 : 1,
            applyCreateDate: dayjs(item.applyDate).format("YYYY/MM/DD"),
            totalHours: item.rentStartTime ? dayjs(item.rentEndTime).diff(dayjs(item.rentStartTime), 'hour') : null,
            rejectRemark: item.rejectRemark,
            rentWorkflowItemDetails: item.rentWorkflowItemDetails,
						dropOffTime: item?.dropOffTime ? dayjs(item.dropOffTime).format("YYYY/MM/DD HH:mm") : null,
						lastUpdated: findLastUpdated(item),
          });

        }
        storeWorkflowItem.resultRentApplyRecordList.infos.forEach((item) => {
          pushRentData(item);
        });

        // 排序(照最後更新時間)
        message.value.sort((a, b) => new Date(b.lastUpdated) - new Date(a.lastUpdated))
      }
		};

		// 動態 c${ 1 ~ 4 } class 加入
		function countFreeAmount(refBind, list) {
			refBind?.map((item) => list.push(item.children.length));
		}

		const searchEvent = async () => {
			if (date.value.start && date.value.end) {
				if (date.value.start > date.value.end) {
					date.value.end = null;
				}
			}

			store.applyRecordListParam.startDate = date.value.start
				? format(new Date(date.value.start))
				: "";
			store.applyRecordListParam.endDate = date.value.end
				? format(new Date(date.value.end))
				: "";
      storeWorkflowItem.rentApplyRecordListParam.startDate = date.value.start
				? format(new Date(date.value.start))
				: "";
      storeWorkflowItem.rentApplyRecordListParam.endDate = date.value.end
        ? format(new Date(date.value.end))
        : "";

			await render();
		};

		const showWokFlowItemData = async (data) => {

      // 差勤
      if (data?.workflowCancelId || data?.workflowItemId) {
        if (data?.workflowCancelId) {
          store.workflowItemStepParam.workflowItemId = data.workflowCancelId;
          await store.actionGetWorkflowCancelStepAsync();
        } else {
          store.workflowItemStepParam.workflowItemId = data.workflowItemId;
          await store.actionGetWorkflowItemStepAsync();
        }
        lightBoxSwitch.value = true;
      }

      if (data?.rentWorkflowItemDetails) {
        currentRentItem.value = data;

        lightBoxSwitch2.value = true;
      }
		};

		const judgeApplyDate = (applyDate, workflowType, isUseShiftDate) => {
			if (applyDate) {
				if (isUseShiftDate || workflowType !== "04") {
					return `${dateFactory.dateFormatWithZero(
						new Date(applyDate)
					)} ${dateFactory.timeFormatWithZeroDeleteSec(new Date(applyDate))}`;
				} else {
					return `${dateFactory.dateFormatWithZero(new Date(applyDate))}`;
				}
			} else {
				return "-";
			}
		};

		return {
			routeLimit,
			free_amount,
			amount_list,
			erpUserInfo,
			date,
			message,
			store,
			storeWorkflow,
			lightBoxSwitch,
      lightBoxSwitch2,
			hasRejectRemark,
			customizeCondition,
			format,
			searchEvent,
			dateFactory,
			showWokFlowItemData,
			workflowType,
      currentRentItem,
		};
	},
};
</script>
