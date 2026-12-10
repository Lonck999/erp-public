<script setup>
import ShowSvg from "@/components/ShowSvg.vue";
import UserInformation from "@/components/UserInformation.vue";
import { useStoreCheckIn } from "@/store/checkIn";
import { useStoreDropdowns } from "@/store/dropdowns";
import { storeToRefs } from "pinia";
import { onMounted, onUnmounted, ref, computed, watchEffect, watch } from "vue";
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";
import { resetEvent } from "@/assets/js/common";

// -------
const route = useRoute();
const router = useRouter();
const clocktimeId = Number(route.params.clocktimeId);
const companyId = Number(route.params.companyId);

// -------
const commonStore = useStoreDropdowns();
const {
  dropdownDepartmentParam,
  resultDropdownDepartment: dropdownDepartments,
  // resultDropdownCompany,
} = storeToRefs(commonStore);
const { actionGetDropdownDepartmentAsync, actionGetDropdownCompanyAsync } =
  commonStore;

// new
const checkInStore = useStoreCheckIn();
const {
  param_clockTime,
  data_clocktime,
  param_currentEmployee,
  data_currentEmployee,
  param_otherEmployee,
  data_otherEmployee,
} = storeToRefs(checkInStore);
const { getClocktimeAsync, getClocktimeEmployee, putClocktimeEmployee } =
  checkInStore;

const originParam = ref(null);
// let initEmployee = [];
// Life Hook

onBeforeRouteLeave(async(to)=>{
  // 該事件在跳轉時執行
  const whitelist = [
    "CheckInList",
    "CheckInAdd",
    "CheckInView",
    "CheckInEdit",
    "CheckInEmployeeEdit",
    "CheckInHistoryList",
    "CheckInHistoryEdit",
    "CheckInHistoryAdd",
    "CheckInHistoryView",
    "CheckInHistoryCopy",
  ];
  // 設置白名單，訪問以下的名稱就可以保留搜尋條件
  if (
    whitelist.indexOf(to.name) === -1
  ) {
    // 如果不在白名單，就直接reset
    await resetEvent("checkIn");
  } else {
    param_clockTime.value = JSON.parse(originParam.value);
  }
});

onMounted(async () => {
  document.querySelector("body").classList.add("loading");
  originParam.value = JSON.stringify(param_clockTime.value);
  param_clockTime.value = {
    companyId: companyId,
    keyword: "",
    isPage: false,
    currentPage: 1,
    pageSize: 10,
    orderBy: null,
    isDesc: false,
  };
  await getClocktimeAsync();

  // employee
  param_otherEmployee.value.clocktimeId = otherClocktime.value[0]?.clocktimeId;
  param_currentEmployee.value.clocktimeId = clocktimeId;
  dropdownDepartmentParam.value.companyId = companyId;

  await Promise.all([
    getClocktimeEmployee(
      param_currentEmployee.value,
      data_currentEmployee.value
    ),
    getClocktimeEmployee(param_otherEmployee.value, data_otherEmployee.value),
    actionGetDropdownDepartmentAsync(),
    actionGetDropdownCompanyAsync(),
  ]).then(() => {
    // // initial data prepare for reset
    // data_currentEmployee.value.infos.forEach((item) => {
    //   initEmployee.push(item.employeeId);
    // });
    dropdownDataSort();
  });
  document.querySelector("body").classList.remove("loading");
});

// 上方表格顯示
const currentClocktime = computed(() => {
  const result = data_clocktime.value.infos?.find(
    (item) => item.clocktimeId === clocktimeId
  );
  return result;
});

// 本打卡時段
const currentDepartment = ref("");
const currentEmployeeDepartment = computed(() => {
  const target = [];
  if (currentDepartment.value) {
    target.push(currentDepartment.value);
    findLowerLevel(currentDepartment.value, target);

    const result = data_currentEmployee.value.infos.filter(function (item) {
      for (let id of target) {
        if (item.departmentId === id) return true;
      }
      return false;
    });

    return result;
  }

  return data_currentEmployee.value.infos;
});

const currentSearchText = ref("");
const currentEmployeeFiltered = computed(() => {
  if (currentSearchText.value) {
    return currentEmployeeDepartment.value?.filter((item) =>
      item.employeeName.includes(currentSearchText.value)
    );
  }

  return currentEmployeeDepartment.value;
});

const currentDropdownLv = ref([]);
const currentDepartmentChange = (event, index) => {
  if (event.target.value === "全部") {
    currentDepartment.value = currentDropdownLv.value[index - 1].current;
    currentDropdownLv.value.splice(index + 1);
  } else {
    currentDepartment.value = Number(event.target.value);

    const child = dropdownDepartments.value.infos.filter((item) => {
      return item.parentId === Number(event.target.value);
    });
    const childTrans = addCurrentOther(child);

    currentDropdownLv.value.splice(index + 1);
    if (child.length !== 0) currentDropdownLv.value.push(childTrans);
  }
};

// 其他打卡時段
const noOther = ref(false);
const otherDepartment = ref("");
const otherEmployeeDepartment = computed(() => {
  const target = [];
  if (otherDepartment.value) {
    target.push(otherDepartment.value);
    findLowerLevel(otherDepartment.value, target);

    const result = data_otherEmployee.value.infos.filter((item) => {
      for (const id of target) {
        if (item.departmentId === id) return true;
      }
      return false;
    });

    return result;
  }

  return data_otherEmployee.value.infos;
});

const otherSearchText = ref("");
const otherEmployeeFiltered = computed(() => {
  if (otherSearchText.value) {
    return otherEmployeeDepartment.value?.filter((item) =>
      item.employeeName.includes(otherSearchText.value)
    );
  }

  return otherEmployeeDepartment.value;
});

const otherDropdownLv = ref([]);
const otherDepartmentChange = (event, index) => {
  if (event.target.value === "全部") {
    otherDepartment.value = otherDropdownLv.value[index - 1].other;
    otherDropdownLv.value.splice(index + 1);
  } else {
    otherDepartment.value = Number(event.target.value);

    const child = dropdownDepartments.value.infos.filter((item) => {
      return item.parentId === Number(event.target.value);
    });
    const childTrans = addCurrentOther(child);

    otherDropdownLv.value.splice(index + 1);
    if (child.length !== 0) otherDropdownLv.value.push(childTrans);
  }
};

// other data
const otherClocktime = computed(() => {
  const result = data_clocktime.value.infos.filter(
    (item) => item.clocktimeId !== clocktimeId && item.status
  );

  if (!result.length) noOther.value = true;
  return result;
});

const clocktimeDropdownChange = async () => {
  document.querySelector("body").classList.add("loading");
  try {
    await getClocktimeEmployee(
      param_otherEmployee.value,
      data_otherEmployee.value
    );
  } catch (error) {}
  document.querySelector("body").classList.remove("loading");
};

// -------
const currentSelected = ref([]);
const toOther = async () => {
  if (!currentSelected.value.length) return;
  document.querySelector("body").classList.add("loading");
  await putClocktimeEmployee(
    currentSelected.value,
    param_otherEmployee.value.clocktimeId
  );

  currentSelected.value = [];
  document.querySelector("body").classList.remove("loading");
  fetchEmployee();
};

const otherSelected = ref([]);
const toCurrent = async () => {
  if (!otherSelected.value.length) return;
  document.querySelector("body").classList.add("loading");
  await putClocktimeEmployee(otherSelected.value, clocktimeId);
  otherSelected.value = [];
  document.querySelector("body").classList.remove("loading");
  fetchEmployee();
};

// dropdown general function -------
async function dropdownDataSort() {
  const clone = JSON.parse(JSON.stringify(dropdownDepartments.value?.infos));
  const root = clone.filter((item) => item.parentId === 0);
  const lv1 = clone.filter((item) => item.parentId === root[0].value);

  if (!root.length) return;
  const rootTrans = addCurrentOther(root);
  rootTrans.current = root[0].value;
  rootTrans.other = root[0].value;

  if (!!lv1.length) {
    const lv1Trans = addCurrentOther(lv1);
    currentDropdownLv.value.push(rootTrans, lv1Trans);
    otherDropdownLv.value.push(rootTrans, lv1Trans);
  } else {
    currentDropdownLv.value.push(rootTrans);
    otherDropdownLv.value.push(rootTrans);
  }
}

function addCurrentOther(source) {
  return {
    data: source,
    current: null,
    other: null,
  };
}

function findLowerLevel(department, finalStore) {
  // finalStore.push(department);
  dropdownDepartments.value?.infos.map((item) => {
    if (item.parentId === department) {
      finalStore.push(item.value);
      findLowerLevel(item.value, finalStore);
    } else {
      return;
    }
  });
}

// general function -------
async function fetchEmployee() {
  document.querySelector("body").classList.add("loading");
  await getClocktimeEmployee(
    param_currentEmployee.value,
    data_currentEmployee.value
  );
  await getClocktimeEmployee(
    param_otherEmployee.value,
    data_otherEmployee.value
  );
  document.querySelector("body").classList.remove("loading");
}
</script>

<template>
  <div class="content_box">
    <UserInformation />

    <div class="out_title_box">
      <p class="out_title">規則資料</p>
    </div>

    <div class="table_box mb_3d75">
      <table>
        <thead>
          <tr class="twoThree50">
            <th><span>公司名稱</span></th>
            <th><span>規則名稱</span></th>
            <th><span>上班類型</span></th>
            <th><span>上班時間</span></th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td data-name="公司名稱">
              {{ currentClocktime?.companyName }}
            </td>
            <td data-name="規則名稱">
              {{ currentClocktime?.clocktimeName }}
            </td>
            <td data-name="上班類型">
              <div>
                {{ currentClocktime?.workTypeName }}
              </div>
            </td>
            <td data-name="上班時間">
              <template v-if="currentClocktime?.workType === '01'">
                {{ currentClocktime?.shiftStart }} ~
                {{ currentClocktime?.shiftEnd }}
              </template>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Data Part -->
    <p class="out_title">編輯成員</p>

    <div class="wrapper mob1">
      <div class="pickup_box">
        <div class="picker">
          <p class="pick_status">本打卡時段成員</p>
          <template v-for="(level, index) in currentDropdownLv" :key="level">
            <div class="select_box" :class="{ stop_event: index === 0 }">
              <label class="select_main">
                <select
                  @change="currentDepartmentChange($event, index)"
                  v-model="level.current"
                  required
                >
                  <option v-if="index !== 0" :value="null">全部</option>
                  <template v-for="lv2 in level.data" :key="lv2.value">
                    <option :value="lv2.value">
                      {{ lv2.text }}
                    </option>
                  </template>
                </select>
                <b class="title">部門-{{ index + 1 }}</b>
                <ShowSvg name="arrow_b" v-if="index !== 0"></ShowSvg>
              </label>
            </div>
          </template>

          <div class="text_box">
            <label class="text_main">
              <!-- 這裡只需要 filter -->
              <input type="text" required v-model.trim="currentSearchText" />
              <b class="title">請輸入關鍵字</b>
            </label>
          </div>

          <div class="employee_pick">
            <template
              v-for="item in currentEmployeeFiltered"
              :key="item.employeeId"
            >
              <div class="radio_box">
                <div class="radio_main checkType">
                  <label class="inputC&R">
                    <input
                      type="checkbox"
                      v-model="currentSelected"
                      :value="item.employeeId"
                    />
                    <b></b>
                    <span>{{ item.employeeName }}</span>
                  </label>
                </div>
              </div>
            </template>

            <p class="empty" v-if="!currentEmployeeFiltered?.length">
              無符合條件的資料
            </p>
          </div>
        </div>

        <div class="pick_arrow_box" :class="{ disabled: noOther }">
          <a class="btn arrow forward" href="javascript:;" @click="toOther()">
            <ShowSvg name="arrow_b" />
          </a>
          <a class="btn arrow back" href="javascript:;" @click="toCurrent()">
            <ShowSvg name="arrow_b" />
          </a>
        </div>

        <div class="picker_wrap" :class="{ disabled: noOther }">
          <div class="select_box mob1">
            <label class="select_main">
              <select
                required
                v-model="param_otherEmployee.clocktimeId"
                @change="clocktimeDropdownChange()"
              >
                <template
                  v-for="item in data_clocktime.infos"
                  :key="item.clocktimeId"
                >
                  <option
                    v-if="item.clocktimeId !== clocktimeId"
                    :value="item.clocktimeId"
                  >
                    {{ item.clocktimeName }}
                  </option>
                </template>
              </select>

              <b v-if="noOther" class="title">無其他打卡時段</b>
              <b v-else class="title">其他打卡時段</b>
              <ShowSvg name="arrow_b"></ShowSvg>
            </label>
          </div>

          <div class="picker">
            <template v-for="(level, index) in otherDropdownLv" :key="level">
              <div class="select_box" :class="{ stop_event: index === 0 }">
                <label class="select_main">
                  <select
                    @change="otherDepartmentChange($event, index)"
                    v-model="level.other"
                    required
                  >
                    <option v-if="index !== 0" :value="null">全部</option>
                    <template v-for="lv2 in level.data" :key="lv2.value">
                      <option :value="lv2.value">
                        {{ lv2.text }}
                      </option>
                    </template>
                  </select>
                  <b class="title">部門-{{ index + 1 }}</b>
                  <ShowSvg name="arrow_b" v-if="index !== 0"></ShowSvg>
                </label>
              </div>
            </template>

            <div class="text_box">
              <label class="text_main">
                <input type="text" required v-model.trim="otherSearchText" />
                <b class="title">請輸入關鍵字</b>
              </label>
            </div>

            <div class="employee_pick">
              <template
                v-for="item in otherEmployeeFiltered"
                :key="item.employeeId"
              >
                <div class="radio_box">
                  <div class="radio_main checkType">
                    <label class="inputC&R">
                      <input
                        type="checkbox"
                        v-model="otherSelected"
                        :value="item.employeeId"
                      />
                      <b></b>
                      <span>{{ item.employeeName }}</span>
                    </label>
                  </div>
                </div>
              </template>
              <p class="empty" v-if="!otherEmployeeFiltered?.length">
                無符合條件的資料
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="btn_box jcc">
      <router-link
        :to="{ name: 'CheckInList' }"
        class="btn gray img_w16 l_size"
      >
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </router-link>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/scss/parameter" as *;
@use "@/assets/scss/premission.scss";

.btn_box {
  @include rwd1023 {
    gap: 1rem;
  }
}

.picker_wrap {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  width: 100%;
}

.pickup_box > .picker {
  width: 100%;
}

.dropdown_box {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
</style>
