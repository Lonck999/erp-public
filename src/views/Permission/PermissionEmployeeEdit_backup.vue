<script setup>
import ShowSvg from "@/components/ShowSvg.vue";
import UserInformation from "@/components/UserInformation.vue";
import { useStoreDropdowns } from "@/store/dropdowns";
import { usePermissionStore } from "@/store/permission/permission";
import { storeToRefs } from "pinia";
import { onMounted, onUnmounted, ref, watch, watchEffect, computed } from "vue";
import { useRoute, useRouter } from "vue-router";

const store = usePermissionStore();
const {
  param,
  storePermissionData,
  employeeParam,
  employeeHadParam,
  employeeNotHadParam,
  storeEmployeeHadData,
  storeEmployeeNotHadData,
} = storeToRefs(store);
const {
  getPermissionAsync,
  getPermissionEmployeeAsync,
  storeParamInitial,
  getDropdownPermissionEmployeesHadAsync,
  getDropdownPermissionEmployeesNotHadAsync,
  putPermissionEmployeeAsync,
  storeEmployeeHadParamInitial,
  storeEmployeeNotHadParamInitial,
} = store;

const commonStore = useStoreDropdowns();
const {
  resultDropdownCompany,
  dropdownDepartmentParam,
  resultDropdownDepartment,
} = storeToRefs(commonStore);
const { actionGetDropdownCompanyAsync, actionGetDropdownDepartmentAsync } =
  commonStore;

const route = useRoute();
const router = useRouter();
const permissionId = Number(route.params.id);
let initHadEmployee = [];
let currentEmployee = [];

onMounted(async () => {
  param.value.permissionId = permissionId;
  employeeParam.value.permissionId = permissionId;
  employeeHadParam.value.permissionId = permissionId;

  await Promise.all([
    actionGetDropdownCompanyAsync(),
    getDropdownPermissionEmployeesHadAsync(),
    getDropdownPermissionEmployeesNotHadAsync(),
  ])
    .then(() => {
      storeEmployeeHadData.value.forEach((item) =>
        initHadEmployee.push(item.value)
      );
      currentEmployee = [...initHadEmployee];
    });

  // await getPermissionAsync();
  // await getPermissionEmployeeAsync();
});

onUnmounted(() => {
  storeParamInitial();
  initAllData();
});

// dropdown
const companyDropdown = ref();
const dropdownList = ref({});
const unDropdownShow = ref(1);
const currentDropdownShow = ref(1);

const companyDropdownChange = async () => {
  try {
    dropdownList.value = [];
    if (!companyDropdown.value) {
      employeeNotHadParam.value.companyId = null;
      employeeHadParam.value.companyId = null;
      getDropdownPermissionEmployeesHadAsync();
      getDropdownPermissionEmployeesNotHadAsync();
      return;
    }

    dropdownDepartmentParam.value.companyId = companyDropdown.value;
    await actionGetDropdownDepartmentAsync();
    dropdownDataSort();

    // Data
    employeeNotHadParam.value.companyId = companyDropdown.value;
    employeeHadParam.value.companyId = companyDropdown.value;
    getDropdownPermissionEmployeesHadAsync();
    getDropdownPermissionEmployeesNotHadAsync();
  } catch (error) {
    
  }
};

const unDropdownChange = (event, index) => {
  if (event.target.value === "") {
    if (index === 0) {
      unDropdownShow.value = 1;
      employeeNotHadParam.value.departmentId = null;
    } else {
      unDropdownShow.value = index;
      employeeNotHadParam.value.departmentId =
        dropdownList.value[index - 1].unSelected;
    }
  } else {
    unDropdownShow.value = index + 2;
    employeeNotHadParam.value.departmentId = event.target.value;
  }

  getDropdownPermissionEmployeesNotHadAsync();
};

const hadDropdownChange = (event, index) => {
  if (event.target.value === "全部") {
    if (index === 0) {
      currentDropdownShow.value = 1;
      employeeHadParam.value.departmentId = null;
    } else {
      currentDropdownShow.value = index;
      employeeHadParam.value.departmentId =
        dropdownList.value[index - 1].hadSelected;
    }
  } else {
    currentDropdownShow.value = index + 2;
    employeeHadParam.value.departmentId = event.target.value;
  }

  getDropdownPermissionEmployeesHadAsync();
};

const unSearchText = ref();
const unSearch = () => {
  employeeNotHadParam.value.keyword = unSearchText.value;
  getDropdownPermissionEmployeesNotHadAsync();
};

const hadSearchText = ref();
const hadSearch = () => {
  employeeHadParam.value.keyword = hadSearchText.value;
  getDropdownPermissionEmployeesHadAsync();
};

const employeeAdd = async () => {
  try {
    const selected = storeEmployeeNotHadData.value.filter(
      (item) => item.isSelect
    );

    selected.forEach((item) => currentEmployee.push(item.value));

    await putPermissionEmployeeAsync(permissionId, currentEmployee);
    getDropdownPermissionEmployeesHadAsync();
    getDropdownPermissionEmployeesNotHadAsync();
  } catch (error) {
    
  }
};

const employeeRemove = async () => {
  try {
    const selected = storeEmployeeHadData.value.filter((item) => item.isSelect);

    selected.forEach((item) => {
      currentEmployee.splice(
        currentEmployee.findIndex((item2) => item2 === item.value),
        1
      );
    });

    await putPermissionEmployeeAsync(permissionId, currentEmployee);
    getDropdownPermissionEmployeesHadAsync();
    getDropdownPermissionEmployeesNotHadAsync();
  } catch (error) {
    
  }
};

function dropdownDataSort() {
  resultDropdownDepartment.value.infos.map((src) => {
    const findPapa = dropdownList.value.find(
      (child) => child.name === `lv${src.parentId}`
    );

    if (!findPapa) {
      dropdownList.value.push({
        name: `lv${src.parentId}`,
        list: [],
        unSelected: null,
        hadSelected: null,
      });
    }

    dropdownList.value
      .find((child) => child.name === `lv${src.parentId}`)
      .list.push(src);
  });
}

async function initAllData() {
  try {
    await putPermissionEmployeeAsync(permissionId, initHadEmployee);
    storeEmployeeHadParamInitial();
    storeEmployeeNotHadParamInitial();
    employeeHadParam.value.permissionId = permissionId;
    companyDropdown.value = null;
    // initDropdown();
    await getDropdownPermissionEmployeesHadAsync();
    getDropdownPermissionEmployeesNotHadAsync();
  } catch (error) {
    
  }
}

function save() {
  initHadEmployee = currentEmployee;

  router.push({
    name: "PermissionEmployee",
    params: { id: permissionId },
  });
}
</script>

<template>
  <div class="content_box">
    <UserInformation />

    <div class="out_title_box">
      <p class="out_title">群組資料</p>
    </div>

    <div class="table_box mb_3d75">
      <table>
        <thead>
          <tr class="twoThree50">
            <th><span>群組權限</span></th>
            <th><span>權限</span></th>
            <th><span>適用公司 </span></th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td data-name="群組權限">
              {{ storePermissionData.info.permissionName }}
            </td>
            <td data-name="權限">
              <div>
                <template
                  v-for="item in storePermissionData.info.menuPermissions"
                  :key="item.menuPermissionId"
                >
                  <span class="menuPermission">{{ item.menuName }}</span>
                </template>
              </div>
            </td>
            <td data-name="適用公司">
              <div>
                <template
                  v-for="item in storePermissionData.info.companies"
                  :key="item.value"
                >
                  <span class="company">{{ item.text }}</span>
                </template>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Data Part -->
    <p class="out_title">新增成員</p>

    <div class="wrapper mob1">
      <div class="pickup_box">
        <!-- <div class="picker">
          <p class="pick_status">未選取</p>

          <template v-for="(level, index) in dropdownList" :key="level">
            <div v-if="index < unDropdownShow" class="select_box">
              <label class="select_main">
                <select
                  required
                  v-model="level.unSelected"
                  @change="unDropdownChange($event, index)"
                >
                  <option value="">全部</option>
                  <template v-for="option in level.list" :key="option.value">
                    <option :value="option.value">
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
              <input
                type="text"
                required
                v-model="unSearchText"
                @input="unSearch()"
              />
              <b class="title">請輸入關鍵字</b>
            </label>
          </div>

          <div class="employee_pick">
            <template v-for="item in storeEmployeeNotHadData" :key="item.value">
              <div class="radio_box">
                <div class="radio_main checkType">
                  <label class="inputC&R">
                    <input type="checkbox" v-model="item.isSelect" />
                    <b></b>
                    <span>{{ item.text }}</span>
                  </label>
                </div>
              </div>
            </template>
            <p class="empty" v-if="storeEmployeeNotHadData?.length === 0">
              無符合條件的資料
            </p>
          </div>
        </div> -->

        <div class="picker">
          <p class="pick_status">本群組成員</p>

          <div class="select_box">
            <label class="select_main">
              <select
                required
                v-model="companyDropdown"
                @change="companyDropdownChange()"
              >
                <option value="">全部</option>
                <template
                  v-for="item in resultDropdownCompany.infos"
                  :key="item.value"
                >
                  <option :value="item.value">{{ item.text }}</option>
                </template>
              </select>
              <b class="title">公司名稱</b>
              <ShowSvg name="arrow_b"></ShowSvg>
            </label>
          </div>

          <template v-for="(level, index) in dropdownList" :key="level">
            <div v-if="index < currentDropdownShow" class="select_box">
              <label class="select_main">
                <select
                  required
                  v-model="level.hadSelected"
                  @change="hadDropdownChange($event, index)"
                >
                  <option :value="null">全部</option>
                  <template v-for="option in level.list" :key="option.value">
                    <option :value="option.value">{{ option.text }}</option>
                  </template>
                </select>
                <b class="title">部門-{{ index + 1 }}</b>
                <ShowSvg name="arrow_b"></ShowSvg>
              </label>
            </div>
          </template>

          <div class="text_box">
            <label class="text_main">
              <input
                type="text"
                required
                v-model="hadSearchText"
                @input="hadSearch()"
              />
              <b class="title">請輸入關鍵字</b>
            </label>
          </div>
          <div class="employee_pick">
            <template v-for="item in storeEmployeeHadData" :key="item.value">
              <div class="radio_box">
                <div class="radio_main checkType">
                  <label class="inputC&R">
                    <input type="checkbox" v-model="item.isSelect" />
                    <b></b>
                    <span>{{ item.text }}</span>
                  </label>
                </div>
              </div>
            </template>
            <p class="empty" v-if="storeEmployeeHadData?.length === 0">
              無符合條件的資料
            </p>
          </div>
        </div>

        <div class="pick_arrow_box">
          <a
            class="btn arrow forward"
            href="javascript:;"
            @click="employeeAdd()"
          >
            <ShowSvg name="arrow_b" />
          </a>
          <a
            class="btn arrow back"
            href="javascript:;"
            @click="employeeRemove()"
          >
            <ShowSvg name="arrow_b" />
          </a>
        </div>

        <div class="picker"></div>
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

.table_box {
  thead {
    tr.twoThree50 {
      th:nth-of-type(2),
      th:nth-of-type(3) {
        width: 50%;
      }
    }
  }
}

.btn_box {
  @include rwd1023 {
    gap: 1rem;
  }
}
</style>
