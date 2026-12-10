<script setup>
import ShowSvg from "@/components/ShowSvg.vue";
import UserInformation from "@/components/UserInformation.vue";
import { useStoreDropdowns } from "@/store/dropdowns";
import { usePermissionStore } from "@/store/permission/permission";
import { storeToRefs } from "pinia";
import { onMounted, onUnmounted, ref, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useGeneral } from "@/store/general";

const store = usePermissionStore();
const {
  param,
  storePermissionData,
  employeeParam,
  storeEmployeeData: data_currentEmployee,
  param_otherEmployee,
  data_otherEmployee,
} = storeToRefs(store);
const {
  getPermissionAsync,
  getPermissionEmployeeAsync,
  storeParamInitial,
  putPermissionEmployeeAsync,
  storeEmployeeParamInitial,
} = store;

const commonStore = useStoreDropdowns();
const {
  resultDropdownCompany,
  resultDropdownDepartment,
  data_currentDepartment,
  data_otherDepartment,
} = storeToRefs(commonStore);
const { actionGetDropdownCompanyAsync, getDropdownDepartment } = commonStore;
const { erpUserInfo } = storeToRefs(useGeneral());

const route = useRoute();
const router = useRouter();

const permissionId = Number(route.params.id);
let initEmployee = [];

onMounted(async () => {
  document.querySelector("body").classList.add("loading");

  // param.value.permissionId = permissionId;
  if (erpUserInfo.value.isEnterpriseAdmin) param.value.isEnterpriseAdmin = null;
  employeeParam.value.permissionId = permissionId;
  employeeParam.value.isPage = false;

  await getPermissionAsync();
  param_otherEmployee.value.permissionId =
    otherPermission.value[0].permissionId;
  param_otherEmployee.value.isPage = false;

  await Promise.all([
    actionGetDropdownCompanyAsync(),
    getPermissionEmployeeAsync(),
    getPermissionEmployeeAsync(
      param_otherEmployee.value,
      data_otherEmployee.value
    ),
  ])
    .then(() => {
      data_currentEmployee.value.infos.forEach((item) => {
        initEmployee.push(item.employeeId);
      });
    })
  document.querySelector("body").classList.remove("loading");
});

onUnmounted(() => {
  // 該事件在跳轉時執行
  const whitelist = ["PermissionEmployee", "PermissionEmployeeEdit"];
  // 設置白名單，訪問以下的名稱就可以保留搜尋條件
  if (
    whitelist.indexOf(router.options.history.state.current.split("/")[1]) === -1
  ) {
    if(router.options.history.state.current.split("/")[1] !== "Permission"){
      sessionStorage.removeItem("storeData");
    }
    sessionStorage.removeItem("storeEmployeeData");
    sessionStorage.removeItem("departmentData");
    // 跳轉到非白名單的頁面，移除儲存的搜尋條件
  }

  storeParamInitial();
  storeEmployeeParamInitial();
});

// current permission -------
const currentPermission = computed(() => {
  const result = storePermissionData.value.infos.find(
    (item) => item.permissionId === permissionId
  );

  return result;
});

const currentCompany = ref(null);
const currentDropdownLv = ref([]);
const currentCompanyChange = async () => {
  document.querySelector("body").classList.add("loading");
  currentDropdownLv.value = [];
  if (!currentCompany.value) {
    document.querySelector("body").classList.remove("loading");
    return;
  }

  await getDropdownDepartment(
    currentCompany.value,
    data_currentDepartment.value
  );

  dropdownDataSort(data_currentDepartment.value.infos, currentDropdownLv.value);
  document.querySelector("body").classList.remove("loading");
};

const currentDepartment = ref();
const currentEmployeeDepartment = computed(() => {
  if (!currentCompany.value) return data_currentEmployee.value.infos;

  const target = [];
  let companySelect = [];
  companySelect = data_currentEmployee.value.infos.filter(
    (item) => item.companyId === currentCompany.value
  );

  if (currentDepartment.value) {
    target.push(currentDepartment.value);
    findLowerLevel(
      currentDepartment.value,
      data_currentDepartment.value.infos,
      target
    );

    const result = data_currentEmployee.value.infos.filter(function (item) {
      for (let id of target) {
        if (item.departmentId === id) return true;
      }
      return false;
    });

    return result;
  } else {
    return companySelect;
  }
});

const currentSearchText = ref();
const currentEmployeeFiltered = computed(() => {
  if (!currentSearchText.value) return currentEmployeeDepartment.value;

  const filteredData = currentEmployeeDepartment.value?.filter((item) =>
    item.employeeName.includes(currentSearchText.value)
  );

  return filteredData;
});

const currentDepartmentChange = (event, index) => {
  if (event.target.value === "全部") {
    currentDepartment.value = currentDropdownLv.value[index - 1].current;
    currentDropdownLv.value.splice(index + 1);
  } else {
    currentDepartment.value = Number(event.target.value);

    const child = data_currentDepartment.value.infos.filter((item) => {
      return item.parentId === Number(event.target.value);
    });
    const childTrans = addCurrentOther(child);

    currentDropdownLv.value.splice(index + 1);
    if (child.length !== 0) currentDropdownLv.value.push(childTrans);
  }
};

// other permission-------
const noOther = ref(false);
const otherPermission = computed(() => {
  const result = storePermissionData.value.infos.filter(
    (item) => item.permissionId !== permissionId
  );

  if (!result.length) noOther.value = true;
  return result;
});

const otherPermissionChange = async () => {
  document.querySelector("body").classList.add("loading");
  await getPermissionEmployeeAsync(
    param_otherEmployee.value,
    data_otherEmployee.value
  );
  document.querySelector("body").classList.remove("loading");
};

const otherCompany = ref(null);
const otherDropdownLv = ref([]);
const otherCompanyChange = async () => {
  otherDropdownLv.value = [];
  if (!otherCompany.value) return;

  document.querySelector("body").classList.add("loading");
  await getDropdownDepartment(otherCompany.value, data_otherDepartment.value);
  dropdownDataSort(data_otherDepartment.value.infos, otherDropdownLv.value);
  document.querySelector("body").classList.remove("loading");
};

const otherDepartment = ref();
const otherEmployeeDepartment = computed(() => {
  if (!otherCompany.value) return data_otherEmployee.value.infos;

  const target = [];
  let companySelect = [];
  companySelect = data_otherEmployee.value.infos.filter(
    (item) => item.companyId === otherCompany.value
  );

  if (otherDepartment.value) {
    target.push(otherDepartment.value);
    findLowerLevel(
      otherDepartment.value,
      data_otherDepartment.value.infos,
      target
    );

    const result = data_otherEmployee.value.infos.filter((item) => {
      for (let id of target) {
        if (item.departmentId === id) return true;
      }
      return false;
    });

    return result;
  } else {
    return companySelect;
  }
});

const otherSearchText = ref();
const otherEmployeeFiltered = computed(() => {
  if (!otherSearchText.value) return otherEmployeeDepartment.value;
  const filteredData = otherEmployeeDepartment.value?.filter((item) =>
    item.employeeName.includes(otherSearchText.value)
  );
  return filteredData;
});

const otherDepartmentChange = (event, index) => {
  if (event.target.value === "全部") {
    otherDepartment.value = otherDropdownLv.value[index - 1].current;
    otherDropdownLv.value.splice(index + 1);
  } else {
    otherDepartment.value = Number(event.target.value);

    const child = data_otherDepartment.value.infos.filter((item) => {
      return item.parentId === Number(event.target.value);
    });
    const childTrans = addCurrentOther(child);

    otherDropdownLv.value.splice(index + 1);
    if (child.length !== 0) otherDropdownLv.value.push(childTrans);
  }
};

// permission exchange -------
const currentSelected = ref([]);
const toOther = async () => {
  if (!currentSelected.value.length) return;
  document.querySelector("body").classList.add("loading");

  // put permission employee
  await putPermissionEmployeeAsync(
    param_otherEmployee.value.permissionId,
    currentSelected.value
  );

  // refresh employee data
  currentSelected.value = [];
  await refetchPermissions();
  document.querySelector("body").classList.remove("loading");
};

const otherSelected = ref([]);
const toCurrent = async () => {
  if (!otherSelected.value.length) return;

  document.querySelector("body").classList.add("loading");
  // put permission employee
  await putPermissionEmployeeAsync(permissionId, otherSelected.value);

  // refresh employee data
  otherSelected.value = [];
  await refetchPermissions();
  document.querySelector("body").classList.remove("loading");
};

// general -------
function dropdownDataSort(source, store) {
  const clone = JSON.parse(JSON.stringify(source));
  const root = clone.filter((item) => item.parentId === 0);
  const lv1 = clone.filter((item) => item.parentId === root[0].value);

  if (!root.length) return;
  const rootTrans = addCurrentOther(root);
  rootTrans.current = root[0].value;

  if (!!lv1.length) {
    const lv1Trans = addCurrentOther(lv1);
    store.push(rootTrans, lv1Trans);
  } else {
    store.push(rootTrans);
  }
}

function addCurrentOther(source) {
  return {
    data: source,
    current: null,
    other: null,
  };
}

function findLowerLevel(departmentId, source, finalStore) {
  source.map((item) => {
    if (item.parentId === departmentId) {
      finalStore.push(item.value);
      findLowerLevel(item.value, source, finalStore);
    } else {
      return;
    }
  });
}

async function refetchPermissions() {
  document.querySelector("body").classList.add("loading");
  await Promise.all([
    getPermissionEmployeeAsync(),
    getPermissionEmployeeAsync(
      param_otherEmployee.value,
      data_otherEmployee.value
    ),
  ]);
  document.querySelector("body").classList.remove("loading");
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
              {{ currentPermission?.permissionName }}
            </td>
            <td data-name="權限">
              <div>
                <template
                  v-for="item in currentPermission?.menuPermissions"
                  :key="item.menuPermissionId"
                >
                  <span class="menuPermission">{{ item.menuName }}</span>
                </template>
              </div>
            </td>
            <td data-name="適用公司">
              <div>
                <template
                  v-for="item in currentPermission?.companies"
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
    <p class="out_title">編輯成員</p>

    <div class="wrapper mob1">
      <div class="pickup_box">
        <div class="picker">
          <p class="pick_status">本群組成員</p>

          <div class="select_box">
            <label class="select_main">
              <select
                required
                v-model="currentCompany"
                @change="currentCompanyChange()"
              >
                <option :value="null">全部</option>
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
            <p class="empty" v-if="currentEmployeeFiltered?.length === 0">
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
                v-model="param_otherEmployee.permissionId"
                @change="otherPermissionChange($event)"
              >
                <template
                  v-for="item in storePermissionData.infos"
                  :key="item.permissionId"
                >
                  <option
                    v-if="item.permissionId !== permissionId"
                    :value="item.permissionId"
                  >
                    {{ item.permissionName }}
                  </option>
                </template>
              </select>

              <b v-if="noOther" class="title">無其他群組權限</b>
              <b v-else class="title">其他群組權限</b>
              <ShowSvg name="arrow_b"></ShowSvg>
            </label>
          </div>

          <div class="picker">
            <div class="select_box">
              <label class="select_main">
                <select
                  required
                  v-model="otherCompany"
                  @change="otherCompanyChange()"
                >
                  <option :value="null">全部</option>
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

            <template v-for="(level, index) in otherDropdownLv" :key="level">
              <div class="select_box" :class="{ stop_event: index === 0 }">
                <label class="select_main">
                  <select
                    @change="otherDepartmentChange($event, index)"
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
              <p class="empty" v-if="otherEmployeeFiltered?.length === 0">
                無符合條件的資料
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="btn_box jcc">
      <router-link
        :to="{ name: 'PermissionEmployee' }"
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
