<template>
  <div class="content_box">
    <UserInformation />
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
    <div class="tool_box many_box">
      <div class="search_box">
        <div class="select_box l_size">
          <label class="select_main">
            <select
              required
              v-model="store.getEmployeeLeaveParam.companyLeaveId"
              @change="search"
            >
              <!-- <option value="" disabled>假別</option> -->
              <option :value="null">全部</option>
              <template v-for="(item, id) in dropdownLeaveTypeList" :key="id">
                <option :value="item.companyLeaveId">
                  {{ item.leaveName }}
                </option>
              </template>
            </select>
            <b class="title">假別</b>
            <showSvg name="arrow_b"></showSvg>
          </label>
        </div>
        <!-- <div class="text_box date">
          <label class="text_main">
            <Datepicker class="date_picker_fit" :class="{ haveVal: startDate }"
              locale="zh-TW" hideOffsetDates autoApply showNowButton nowButtonLabel="TODAY" preventMinMaxNavigation
              :clearable="true" :enableTimePicker="false" :format="format"
              :maxDate="endDate"
              v-model="startDate"
              @update:model-value="search"
              >
              <template #input-icon>
                <showSvg name="date2" />
              </template>
            </Datepicker>
            <b class="title" :class="{ focus: startDate }">開始時間</b>
          </label>
        </div> -->
        <div class="text_box has_icon date">
          <label class="text_main">
            <Datepicker
              class="date_picker_fit"
              :class="{ haveVal: startDate }"
              week-start="0"
              locale="zh-TW"
              hideOffsetDates
              autoApply
              showNowButton
              nowButtonLabel="TODAY"
              :clearable="true"
              :enableTimePicker="false"
              :format="format"
              v-model="startDate"
              @update:model-value="search"
            >
              <template #input-icon>
                <showSvg name="date2" />
              </template>
            </Datepicker>
            <b class="title" :class="{ focus: startDate }">開始時間</b>
          </label>
        </div>
        <div class="text_box has_icon date">
          <label class="text_main">
            <Datepicker
              class="date_picker_fit"
              :class="{ haveVal: endDate }"
              week-start="0"
              locale="zh-TW"
              hideOffsetDates
              autoApply
              showNowButton
              nowButtonLabel="TODAY"
              :clearable="true"
              :enableTimePicker="false"
              :format="format"
              :minDate="startDate"
              v-model="endDate"
              @update:model-value="search"
            >
              <template #input-icon>
                <showSvg name="date2" />
              </template>
            </Datepicker>
            <b class="title" :class="{ focus: endDate }">結束時間</b>
          </label>
        </div>
        <!-- <div class="text_box date">
          <label class="text_main">
            <Datepicker class="date_picker_fit" :class="{ haveVal: endDate }"
              locale="zh-TW" hideOffsetDates autoApply showNowButton nowButtonLabel="TODAY" preventMinMaxNavigation
              :clearable="true" :enableTimePicker="false" :format="format"
              :minDate="startDate"
              v-model="endDate"
              @update:model-value="search"
              >
              <template #input-icon>
                <showSvg name="date2" />
              </template>
            </Datepicker>
            <b class="title" :class="{ focus: endDate }">結束時間</b>
          </label>
        </div> -->
        <!-- 現階段還不需要這部份，先隱藏起來
        <div class="select_box l_size">
          <label class="select_main">
            <select required>
              <option value="" disabled>簽核狀態</option>
              <option value="">全部</option>
            </select>
            <b class="title">簽核狀態</b>
            <showSvg name="arrow_b"></showSvg>
          </label>
        </div>
        <div class="select_box l_size">
          <label class="select_main">
            <select required>
              <option value="" disabled>簽核結果</option>
              <option value="">全部</option>
            </select>
            <b class="title">簽核結果</b>
            <showSvg name="arrow_b"></showSvg>
          </label>
        </div> -->
        <!-- <a href="javascript:;" class="btn search" @click="search">
          <img src="@/assets/img/icon/search.svg" />
          搜尋
        </a> -->
      </div>
      <div class="btn_box listUse">
        <router-link
          v-if="routeLimit.isCreate"
          :to="{
            name: 'EmployeeLeaveAdd',
            params: {
              employeeCode: route.params.employeeCode,
            },
          }"
          class="btn yellow"
        >
          <img src="@/assets/img/icon/add.svg" />
          新增
        </router-link>
        <router-link
          :to="{
            name: 'EmployeeList',
          }"
          class="btn gray"
        >
          <img src="@/assets/img/icon/turn-back.svg" />
          返回
        </router-link>
      </div>
    </div>

    <div class="table_box mb_3d75rem mb_rwd_2d5rem scroll">
      <table>
        <thead>
          <tr>
            <th class="w_200">
              <span> 假別 </span>
            </th>
            <th class="w_150 tc">
              <span> 最後調整日期 </span>
            </th>
            <th class="w_80 tc">
              <span> 給假時數 </span>
            </th>
            <th class="w_80 tc">
              <span> 已使用時數 </span>
            </th>
            <th class="tc w_225">
              <span> 有效區間 </span>
            </th>
            <th>
              <span> 給假說明 </span>
            </th>
            <!-- 現階段還不需要這部份，先隱藏起來
            <th class="w_100">
              <span> 簽核狀態 </span>
            </th>
            <th class="w_150">
              <span> 簽核結果 </span>
            </th> -->
            <th class="from_tools">
              <span>操作</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, id) in store.resultEmployeeLeave" :key="id">
            <td data-name="假別">{{ item.leaveName }}</td>
            <td data-name="最後調整日期" class="tc">
              {{ item.createDate ? format(new Date(item.createDate)) : "" }}
            </td>
            <td data-name="給假時數" class="tc">{{ item.leaveHour }}</td>
            <td data-name="已使用時數" class="tc">{{ item.leaveUsedHour }}</td>
            <td data-name="有效區間" class="tc">
              {{
                item.leaveStartDate
                  ? dateFactory.dateFormatWithZero(
                      new Date(item.leaveStartDate)
                    )
                  : ""
              }}
              ~
              {{
                item.leaveEndDate
                  ? dateFactory.dateFormatWithZero(new Date(item.leaveEndDate))
                  : ""
              }}
            </td>
            <td data-name="給假說明">{{ item.remark }}</td>
            <!-- 現階段還不需要這部份，先隱藏起來
            <td data-name="簽核狀態"></td>
            <td data-name="簽核結果"></td> -->
            <td class="from_tools c1">
              <div class="from_tools_box">
                <router-link
                  v-if="routeLimit.isUpdate"
                  :to="{
                    name: 'EmployeeLeaveEdit',
                    params: {
                      employeeCode: route.params.employeeCode,
                      employeeLeaveId: item.employeeLeaveId,
                    },
                  }"
                  class="td_brown"
                >
                  <showSvg name="edit"></showSvg>
                  編輯
                </router-link>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-if="store.resultEmployeeLeave.length === 0" class="noDataText"></div>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted, computed } from "vue";
import UserInformation from "@/components/UserInformation.vue";
import showSvg from "@/components/ShowSvg.vue";
import {
  format,
  routeInfo,
  dateFactory,
  resetEvent,
} from "@/assets/js/common.js";
import { useStoreEmployeeLeave } from "@/store/employeeLeave";
import { useStoreEmployee } from "@/store/employee";
import { useStoreDropdowns } from "@/store/dropdowns";
import { useRoute } from "vue-router";
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/dist/main.css";
import { useStoreCompanyLeave } from "@/store/companyLeave";
import { useRouter, onBeforeRouteLeave } from "vue-router";

export default {
  props: {
    title: String,
  },
  components: { UserInformation, showSvg, Datepicker },
  setup() {
    const store = useStoreEmployeeLeave();
    const storeEmployee = useStoreEmployee();
    const route = useRoute();
    const router = useRouter();
    const showEmployeeData = ref({});
    const storeDropdowns = useStoreDropdowns();
    const dropdownComputeLeaveTypeList = ref([]);
    const dropdownLeaveTypeList = ref([]);
    const computeLeaveTypeVal = ref();
    const storeCompanyLeave = useStoreCompanyLeave();
    const startDate = ref("");
    const endDate = ref("");

    let routeLimit = computed(() =>
      routeInfo.value.find((item) => item.menuName === "EmployeeList")
    );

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
      const whitelistB = [
        "EmployeeLeaveList",
        "EmployeeLeaveAdd",
        "EmployeeLeaveEdit",
      ];
      // 設置白名單，訪問以下的名稱就可以保留搜尋條件
      if (
        whitelist.indexOf(
          to.name
        ) === -1
      ) {
        // 如果不在白名單，就直接reset
        await resetEvent("employee");
      } else {
        if (
          whitelistB.indexOf(
            to.name
          ) === -1
        ) {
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
      store.getEmployeeLeaveParam.employeeId = parseInt(
        route.params.employeeCode
      );
      store.getEmployeeLeaveParam.employeeLeaveId = null;

      await Promise.all([
        storeEmployee.actionGetEmployeeAsync(),
        storeDropdowns.actionGetDropdownComputeLeaveTypeAsync(),
        store.actionGetEmployeeLeaveAsync(),
      ]);

      // await storeEmployee.actionGetEmployeeAsync();
      // await storeDropdowns.actionGetDropdownComputeLeaveTypeAsync();
      // await store.actionGetEmployeeLeaveAsync();
      storeCompanyLeave.getCompanyLeaveParam.companyId =
        storeEmployee.resultEmployee.info.companyId;

      await storeCompanyLeave.actionGetCompanyLeaveAsync();
      dropdownLeaveTypeList.value = storeCompanyLeave.resultCompanyLeave.infos;
      showEmployeeData.value = storeEmployee.resultEmployee.info;

      dropdownComputeLeaveTypeList.value =
        storeDropdowns.resultComputeLeaveType.infos;
      computeLeaveTypeVal.value = dropdownComputeLeaveTypeList.value.filter(
        (item) => item.value === showEmployeeData.value.computeLeaveType
      )[0].text;
      document.querySelector("body").classList.remove("loading");
    });

    const search = async () => {
      document.querySelector("body").classList.add("loading");
      if (startDate.value && endDate.value) {
        if (startDate.value > endDate.value) {
          endDate.value = null;
        }
      }
      store.getEmployeeLeaveParam.searchStartDate = startDate.value
        ? dateFactory.dateFormatWithZero(new Date(startDate.value))
        : "";
      store.getEmployeeLeaveParam.searchEndDate = endDate.value
        ? dateFactory.dateFormatWithZero(new Date(endDate.value))
        : "";
      await store.actionGetEmployeeLeaveAsync();
      document.querySelector("body").classList.remove("loading");
    };

    return {
      showEmployeeData,
      route,
      dropdownComputeLeaveTypeList,
      computeLeaveTypeVal,
      dropdownLeaveTypeList,
      store,
      startDate,
      endDate,
      routeLimit,
      format,
      search,
      dateFactory,
    };
  },
};
</script>
