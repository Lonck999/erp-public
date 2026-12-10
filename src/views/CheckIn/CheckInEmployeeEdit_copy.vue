<script setup>
import ShowSvg from "@/components/ShowSvg.vue";
import UserInformation from "@/components/UserInformation.vue";
import { useStoreCheckIn } from "@/store/checkIn";
import { useStoreDropdowns } from "@/store/dropdowns";
import { storeToRefs } from "pinia";
import { onMounted, onUnmounted, ref, computed, watchEffect, watch } from "vue";
import { useRoute, useRouter } from "vue-router";

// -------
const route = useRoute();
const router = useRouter();
const clocktimeId = Number(route.params.clocktimeId);
const companyId = Number(route.params.companyId);

// -------
const commonStore = useStoreDropdowns();
const {
  dropdownDepartmentParam,
  resultDropdownDepartment,
  resultDropdownCompany,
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

// 上方表格顯示
const currentClocktime = computed(() => {
  const result = data_clocktime.value.infos?.find(
    (item) => item.clocktimeId === companyId
  );
  return result;
});

// department dropdown
const dropdownList = ref([]);
const currentDropdownShow = ref(1);
const otherDropdownShow = ref(1);

// 本打卡時段
const currentDepartment = ref("");
const currentEmployeeDepartment = computed(() => {
  if (currentDepartment.value) {
    return data_currentEmployee.value.infos?.filter(
      (item) => item.departmentName === currentDepartment.value
    );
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

const currentDepartmentChange = (event, index) => {
  if (event.target.value === "全部") {
    if (index === 0) {
      currentDropdownShow.value = 1;
      currentDepartment.value = "";
    } else {
      currentDropdownShow.value = index + 1;
      currentDepartment.value = dropdownList.value[index - 1].current;
    }
  } else {
    currentDropdownShow.value = index + 2;
    currentDepartment.value = event.target.value;
  }
};

watchEffect(() => {
});

// 其他打卡時段
const noOther = ref(false);
const otherDepartment = ref("");
const otherEmployeeDepartment = computed(() => {
  if (otherDepartment.value) {
    return data_otherEmployee.value.infos?.filter(
      (item) => item.departmentName === otherDepartment.value
    );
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

const otherDepartmentChange = (event, index) => {
  // if (event.target.value === "") {
  if (event.target.value === "全部") {
    if (index === 0) {
      otherDropdownShow.value = 1;
      otherDepartment.value = "";
    } else {
      otherDropdownShow.value = index + 1;
      otherDepartment.value = dropdownList.value[index - 1].other;
    }
  } else {
    otherDropdownShow.value = index + 2;
    otherDepartment.value = event.target.value;
  }
};

const otherClocktime = computed(() => {
  const result = data_clocktime.value.infos.filter(
    (item) => item.clocktimeId !== clocktimeId && item.status
  );

  if (!result.length) noOther.value = true;
  return result;
});

const clocktimeDropdownChange = async () => {
  try {
    await getClocktimeEmployee(
      param_otherEmployee.value,
      data_otherEmployee.value
    );
  } catch (error) {
    
  }
};

// -------
const toOther = async () => {
  const target = [];
  data_currentEmployee.value.infos.forEach((item) => {
    if (item.isSelect) target.push(item.employeeId);
  });

  await putClocktimeEmployee(target, param_otherEmployee.value.clocktimeId);

  fetchEmployee();
};

const toCurrent = async () => {
  const target = [];
  data_otherEmployee.value.infos.forEach((item) => {
    if (item.isSelect) target.push(item.employeeId);
  });

  await putClocktimeEmployee(target, clocktimeId);

  fetchEmployee();
};

let initEmployee = [];
// Life Hook
onMounted(async () => {
  param_clockTime.value.companyId = companyId;
  await getClocktimeAsync();
  
  // employee
  param_otherEmployee.value.clocktimeId = otherClocktime.value[0]?.clocktimeId;
  param_currentEmployee.value.clocktimeId = clocktimeId;
  // other clocktime dropdown
  dropdownDepartmentParam.value.companyId = clocktimeId;

  await Promise.all([
    getClocktimeEmployee(
      param_currentEmployee.value,
      data_currentEmployee.value
    ),
    getClocktimeEmployee(param_otherEmployee.value, data_otherEmployee.value),
    actionGetDropdownDepartmentAsync(),
    actionGetDropdownCompanyAsync(),
  ]).then(() => {
    // initial
    data_currentEmployee.value.infos.forEach((item) => {
      initEmployee.push(item.employeeId);
    });

    // dropdownDataSort
    dropdownDataSort();
  });
});

onUnmounted(() => {
  checkInStore.$reset();
  // initAllData();
});

// -------
function fetchEmployee() {
  getClocktimeEmployee(param_currentEmployee.value, data_currentEmployee.value);
  getClocktimeEmployee(param_otherEmployee.value, data_otherEmployee.value);
}

function dropdownDataSort() {
  resultDropdownDepartment.value.infos.map((src) => {
    const findPapa = dropdownList.value.find(
      (child) => child.name === `lv${src.parentId}`
    );

    if (!findPapa) {
      dropdownList.value.push({
        name: `lv${src.parentId}`,
        list: [],
        current: null,
        other: null,
      });
    }

    dropdownList.value
      .find((child) => child.name === `lv${src.parentId}`)
      .list.push(src);
  });
}

function save() {
  router.push({ name: "CheckInList" });
}

async function initAllData() {
  await putClocktimeEmployee(initEmployee, clocktimeId);
  fetchEmployee();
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

          <template v-for="(level, index) in dropdownList" :key="level">
            <div v-if="index < currentDropdownShow" class="select_box">
              <label class="select_main">
                <select
                  required
                  v-model="level.current"
                  @change="currentDepartmentChange($event, index)"
                >
                  <option :value="null">全部</option>
                  <template v-for="option in level.list" :key="option.value">
                    <option :value="option.text">
                      {{ option.text }}
                    </option>
                  </template>
                </select>
                <b class="title">部門-{{ index + 1 }}</b>
                <ShowSvg name="arrow_b"></ShowSvg>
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
                    <input type="checkbox" v-model="item.isSelect" />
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
            <template v-for="(level, index) in dropdownList" :key="level">
              <div v-if="index < otherDropdownShow" class="select_box">
                <label class="select_main">
                  <select
                    required
                    v-model="level.other"
                    @change="otherDepartmentChange($event, index)"
                  >
                    <option :value="null">全部</option>
                    <template v-for="option in level.list" :key="option.value">
                      <option :value="option.text">{{ option.text }}</option>
                    </template>
                  </select>
                  <b class="title">部門-{{ index + 1 }}</b>
                  <ShowSvg name="arrow_b"></ShowSvg>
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
                      <input type="checkbox" v-model="item.isSelect" />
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
      <button type="submit" class="btn yellow img_w16 l_size" @click="save()">
        <img src="@/assets/img/icon/save.svg" />
        存檔
      </button>
      <button class="btn gray l_size" @click="initAllData()">
        <img src="@/assets/img/icon/restore.svg" />
        重設
      </button>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/scss/parameter" as *;
@use "@/assets/scss/premission.scss";

// .right_side {
//   width: calc(50% - 2rem);
//   margin-left: auto;

//   @include rwd1023 {
//     width: 100%;
//   }
// }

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
</style>
