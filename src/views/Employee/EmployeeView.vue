<template>
  <div class="content_box">
    <UserInformation />
    <DepartmentSelect
      :companyId="companyIdModel"
      @departmentTree="getDepartmentTreeData"
    />
    <p class="out_title">{{ title }}</p>
    <div class="content_main mt_0 stop_eventForm">
      <div class="label_form">
        <div class="select_box fullup">
          <label class="select_main">
            <select required v-model="companyIdModel">
              <option value="" selected>請選擇</option>
              <template
                v-for="(dropdownCompany, id) in dropdownCompanyList"
                :key="id"
              >
                <option :value="dropdownCompany.value" selected>
                  {{ dropdownCompany.text }}
                </option>
              </template>
            </select>
            <b class="title">*公司名稱</b>
            <Svg name="arrow_b"></Svg>
          </label>
        </div>
        <div class="select_box">
          <label class="select_main">
            <select required v-model="store.putData.shiftType">
              <option value="" selected>請選擇</option>
              <template v-for="(item, id) in dropdownShiftTypeList" :key="id">
                <option :value="item.value">{{ item.text }}</option>
              </template>
            </select>
            <b class="title">*工時制度</b>
            <Svg name="arrow_b"></Svg>
          </label>
        </div>
        <div class="select_box">
          <label class="select_main">
            <select required v-model="store.putData.computeLeaveType">
              <option value="" selected>請選擇</option>
              <template
                v-for="(item, id) in dropdownComputeLeaveTypeList"
                :key="id"
              >
                <option :value="item.value">{{ item.text }}</option>
              </template>
            </select>
            <b class="title">*特休請領制度</b>
            <Svg name="arrow_b"></Svg>
          </label>
        </div>
        <!-- <div class="text_box">
          <label class="text_main">
            <input type="text" required />
            <b class="title">*轉帳帳號</b>
          </label>
        </div> -->
        <div class="select_box">
          <label class="select_main">
            <select required v-model="store.putData.clocktimeId">
              <option value="" selected>請選擇</option>
              <template v-for="(data, id) in dropdownClocktimeList" :key="id">
                <option :value="data.value" selected>{{ data.text }}</option>
              </template>
            </select>
            <b class="title">*上班時段</b>
            <Svg name="arrow_b"></Svg>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              required
              v-model.trim="store.putData.employeeName"
            />
            <b class="title">*姓名</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              required
              type="text"
              v-model.trim="store.putData.employeeEnglishName"
            />
            <b class="title">英文姓名</b>
          </label>
        </div>
      </div>
      <p class="moses_line" v-show="companyIdModel"></p>
      <div class="label_form">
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
                <select required v-model="departmentNameSelect[id]">
                  <!-- <option value="" disabled>部門</option> -->
                  <option :value="null" v-if="id !== 0">無</option>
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
                <b class="title">*部門{{ id + 1 }}</b>
                <Svg name="arrow_b"></Svg>
              </label>
            </div>
          </template>
          <!-- <div class="select_box" v-show="companyIdModel && departmentList[0].length != 0">
            <label class="select_main">
              <select v-model="departmentAModel" required>
                <option value="" selected>請選擇</option>
                <option value="none" selected>無</option>
                <template v-for="(item, id) in departmentList[0]" :key="id">
                  <option :value="item.value">{{ item.text }}</option>
                </template>
              </select>
              <b class="title">*部門-1</b>
              <Svg name="arrow_b"></Svg>
            </label>
          </div>
          <div class="select_box" v-show="companyIdModel && departmentList[1].length != 0">
            <label class="select_main">
              <select required v-model="departmentBModel">
                <option value="" selected>請選擇</option>
                <option value="none" selected>無</option>
                <template v-for="(item, id) in departmentList[1]" :key="id">
                  <option :value="item.value">{{ item.text }}</option>
                </template>
              </select>
              <b class="title">*部門-2</b>
              <Svg name="arrow_b"></Svg>
            </label>
          </div>
          <div class="select_box" v-show="companyIdModel && departmentList[2].length != 0">
            <label class="select_main">
              <select required v-model="departmentCModel">
                <option value="" selected>請選擇</option>
                <option value="none" selected>無</option>
                <template v-for="(item, id) in departmentList[2]" :key="id">
                  <option :value="item.value">{{ item.text }}</option>
                </template>
              </select>
              <b class="title">*部門-3</b>
              <Svg name="arrow_b"></Svg>
            </label>
          </div> -->
        </div>
        <div class="department_box">
          <div class="text_box">
            <label class="text_main">
              <input
                type="text"
                required
                v-model.trim="store.putData.jobTitle"
              />
              <b class="title">*職稱</b>
            </label>
          </div>
          <div class="text_box">
            <label class="text_main">
              <input
                type="text"
                required
                v-model.trim="store.putData.employeeCode"
              />
              <b class="title">*員編</b>
            </label>
          </div>
        </div>
        <div class="text_box has_icon date">
          <label class="text_main">
            <Datepicker
              class="date_picker_fit"
              :class="{ haveVal: store.putData.startDate }"
              week-start="0"
              locale="zh-TW"
              hideOffsetDates
              autoApply
              showNowButton
              nowButtonLabel="TODAY"
              :clearable="true"
              :enableTimePicker="false"
              :format="format"
              v-model="store.putData.startDate"
            >
              <template #input-icon>
                <Svg name="date"></Svg>
              </template>
            </Datepicker>
            <b class="title" :class="{ focus: store.putData.startDate }"
              >*到職日</b
            >
          </label>
        </div>
        <div class="text_box has_icon date">
          <label class="text_main">
            <Datepicker
              class="date_picker_fit"
              :class="{ haveVal: store.putData.endDate }"
              week-start="0"
              locale="zh-TW"
              hideOffsetDates
              autoApply
              showNowButton
              nowButtonLabel="TODAY"
              :clearable="true"
              :enableTimePicker="false"
              :format="format"
              v-model="store.putData.endDate"
            >
              <template #input-icon>
                <Svg name="date"></Svg>
              </template>
            </Datepicker>
            <b class="title" :class="{ focus: store.putData.endDate }"
              >離職日</b
            >
          </label>
        </div>
      </div>
      <p class="moses_line"></p>
      <div class="label_form">
        <div class="text_box has_icon date">
          <label class="text_main">
            <Datepicker
              class="date_picker_fit"
              :class="{ haveVal: store.putData.employeeBirthday }"
              week-start="0"
              locale="zh-TW"
              hideOffsetDates
              autoApply
              showNowButton
              nowButtonLabel="TODAY"
              :clearable="true"
              :enableTimePicker="false"
              :format="format"
              v-model="store.putData.employeeBirthday"
            >
              <template #input-icon>
                <Svg name="date"></Svg>
              </template>
            </Datepicker>
            <b class="title" :class="{ focus: store.putData.employeeBirthday }"
              >*生日</b
            >
          </label>
        </div>
        <div class="radio_box">
          <b class="title">*性別</b>
          <div class="radio_main">
            <label>
              <input
                type="radio"
                value="M"
                name="gender"
                required
                v-model="store.putData.gender"
              />
              <b></b>
              男
            </label>
            <label>
              <input
                type="radio"
                value="F"
                name="gender"
                required
                v-model="store.putData.gender"
              />
              <b></b>
              女
            </label>
          </div>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              required
              v-model.trim="store.putData.employeePhone"
            />
            <b class="title">*公司電話</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              required
              v-model.trim="store.putData.employeeCellphone"
            />
            <b class="title">*手機</b>
          </label>
        </div>
        <div class="text_box full">
          <label class="text_main">
            <input
              name="employeeEmail"
              type="email"
              required
              v-model.trim="store.putData.employeeEmail"
            />
            <b class="title">*E-mail</b>
          </label>
        </div>
      </div>
      <p class="moses_line"></p>
      <div class="label_form">
        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              required
              v-model.trim="store.putData.employeeAccount"
              name="employeeAccount"
            />
            <b class="title">*帳號</b>
          </label>
        </div>
        <div class="select_box">
          <label class="select_main">
            <select required v-model="store.putData.permissionId">
              <option value="" selected>請選擇</option>
              <template v-for="(item, id) in dropdownPermission" :key="id">
                <option :value="item.value">
                  {{ item.text }}
                </option>
              </template>
            </select>
            <b class="title">*權限群組</b>
            <Svg name="arrow_b"></Svg>
          </label>
        </div>
        <div
          v-if="dropdownFlowRole.length > 0"
          class="select_box multiple_box flow_role"
          :class="{
            focus: multipleValue.length > 0,
            multiple_focus: multipleValue.length <= 0,
          }"
        >
          <label class="select_main">
            <select required class="multiple_select">
              <option value="" selected>請選擇</option>
              <template v-for="(item, id) in dropdownFlowRole" :key="id">
                <option :value="item.value" :data-text="item.text">
                  {{ item.text }}
                </option>
              </template>
            </select>
            <b class="title">簽核角色 - 可複選</b>
            <Svg name="arrow_b"></Svg>
            <div class="multiple">
              <p
                v-for="(multiple, id) in multiples"
                :key="id"
                class="stop_event"
              >
                {{ multiple }}
              </p>
            </div>
          </label>
        </div>
        <div class="radio_box">
          <b class="title">*免打卡</b>
          <div class="radio_main">
            <label>
              <input
                type="radio"
                name="stringIsFreeClock"
                value="true"
                v-model="stringIsFreeClock"
                required
              />
              <b></b>
              是
            </label>
            <label>
              <input
                type="radio"
                name="stringIsFreeClock"
                value="false"
                v-model="stringIsFreeClock"
                required
              />
              <b></b>
              否
            </label>
          </div>
        </div>
      </div>
      <p class="moses_line"></p>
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
                      {{ fileName }}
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
      </div>
    </div>
    <div class="btn_box jcc">
      <button class="btn gray l_size" @click="backEvent">
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </button>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/dist/main.css";
import UserInformation from "@/components/UserInformation.vue";
import Svg from "@/components/ShowSvg.vue";
import { useStoreEmployee } from "@/store/employee";
import { useStoreDropdowns } from "@/store/dropdowns";
import { useStoreEmployeeFlowRole } from "@/store/employeeFlowRole";
import DepartmentSelect from "@/components/GetDepartmentData.vue";

export default {
  props: {
    title: String,
  },
  components: {
    UserInformation,
    Svg,
    Datepicker,
    DepartmentSelect,
  },
  setup(props) {
    // 假資料

    /* ======== datepicker相關 ========= */

    let startDate = ref(null);
    let endDate = ref(null);
    let employeeBirthday = ref(null);

    const format = (date) => {
      const day = date.getDate();
      const month = date.getMonth() + 1;
      const year = date.getFullYear();
      return `${year}/${month}/${day}`;
    };

    /* ======== 複選選單相關 ========= */

    const multiples = ref([]);

    const multipleEvent = (e) => {
      if (e.target.value === "") {
        return;
      }
      multipleValue.value.push(parseInt(e.target.value));
      multiples.value.push(
        document
          .querySelectorAll(`.flow_role option[value='${e.target.value}']`)[0]
          .getAttribute("data-text")
      );
      document
        .querySelectorAll(`.flow_role option[value='${e.target.value}']`)[0]
        .classList.add("d_none");
      store.putData.employeeFlowRoles = multipleValue.value;
    };

    /* ======== API與驗證相關 ========= */

    const store = useStoreEmployee();
    const storeDropdowns = useStoreDropdowns();
    const storeEmployeeFlowRole = useStoreEmployeeFlowRole();
    const dropdownCompanyList = ref([]);
    const dropdownEmployeeFlowRole = ref([]);
    const dropdownFlowRole = ref([]);
    const dropdownPermission = ref([]);
    const route = useRoute();
    const router = useRouter();
    const companyIdModel = ref(null);
    const departmentAModel = ref(null);
    const departmentBModel = ref(null);
    const departmentCModel = ref(null);
    const departmentList = ref([[], [], []]);
    const dropdownClocktimeList = ref([]);
    const dropdownShiftTypeList = ref([]);
    const dropdownComputeLeaveTypeList = ref([]);
    const dropdownDepartmentList = ref([]);
    const departmentNameSelect = ref([null]);
    let stringIsFreeClock = ref("null");
    let isFreeClockSwitch = ref(false);
    let permissionValue = ref("");
    let multipleValue = ref([]);

    /* ======== 0418檔案上傳相關 ========= */
    const storeGet = ref();
    const storeGetFilaA = ref();
    const fileName = ref("");

    onUnmounted(() => {
      // 該事件在跳轉時執行
      const whitelist = [
        "EmployeeList",
        "EmployeeAdd",
        "EmployeeView",
        "EmployeeEdit",
        "EmployeeLeaveList",
      ];
      // 設置白名單，訪問以下的名稱就可以保留搜尋條件
      if (
        whitelist.indexOf(
          router.options.history.state.current.split("/")[1]
        ) === -1
      ) {
        sessionStorage.removeItem("storeData");
        sessionStorage.removeItem("departmentData");
        // 跳轉到非白名單的頁面，移除儲存的搜尋條件
        if (
          router.options.history.state.current.split("/")[1] === "SalarySetting"
        ) {
          sessionStorage.removeItem("storeData");
          sessionStorage.removeItem("storeEmployeeData");
          sessionStorage.removeItem("departmentData");
          sessionStorage.removeItem("isReload");
        }
      }
    });

    onMounted(async () => {
      await initialSet();
      storeGet.value = store.resultEmployee.info;
      storeGetFilaA.value =
        storeGet.value?.offerLetterFile.split(".")[
          storeGet.value?.offerLetterFile.split(".").length - 1
        ];
      fileName.value =
        storeGet.value.offerLetterFile.split("/")[
          storeGet.value.offerLetterFile.split("/").length - 1
        ];
    });

    const initialSet = async (skip) => {
      document.querySelector("body").classList.add("loading");
      if (!skip) {
        store.$reset();
        storeDropdowns.$reset();
        storeEmployeeFlowRole.$reset();
      }

      store.employeeParam.employeeId = parseInt(route.params.employeeCode);

      await store.actionGetEmployeeAsync();
      companyIdModel.value = store.resultEmployee.info.companyId;
      await store.actionGetEmployeePostDataAsync();
      stringIsFreeClock.value = store.putData.isFreeClock.toString();
      isFreeClockSwitch.value = true;

      await Promise.all([
        storeDropdowns.actionGetDropdownCompanyAsync(),
        callStoreDropdownDepartment(),
        callStoreDropdownFlowRole(),
        callStoreDropdownPermission(),
      ]);
      await callStoreEmployeeFlowRole(
        store.resultEmployee.info.employeeId,
        true
      );
      // await storeDropdowns.actionGetDropdownCompanyAsync();
      // await callStoreDropdownDepartment();
      // await callStoreDropdownFlowRole();
      // await callStoreEmployeeFlowRole(
      //   store.resultEmployee.info.employeeId,
      //   true
      // );
      // await callStoreDropdownPermission();
      storeDropdowns.dropdownClocktimeParam.companyId =
        store.resultEmployee.info.companyId;
      await storeDropdowns.actionGetDropdownClocktimeAsync();
      dropdownClocktimeList.value =
        storeDropdowns.resultDropdownClocktime.infos;
      await storeDropdowns.actionGetDropdownShiftTypeAsync();
      dropdownShiftTypeList.value =
        storeDropdowns.resultDropdownShiftType.infos;
      await storeDropdowns.actionGetDropdownComputeLeaveTypeAsync();
      dropdownComputeLeaveTypeList.value =
        storeDropdowns.resultComputeLeaveType.infos;

      const getParentIdLoop = (pId) => {
        const target = storeDropdowns.getResultDropdownDepartment.infos.find(
          (item) => item.value === pId
        );
        newTarget = target.parentId;
        return target.value;
      };
      let newTarget;

      for (let i in dropdownDepartmentList.value) {
        if (!dropdownDepartmentList.value[i].length) {
          if (
            dropdownDepartmentList.value[i].value ===
            store.getResultEmployee.info.departmentId
          ) {
            departmentNameSelect.value[i] =
              dropdownDepartmentList.value[i].value;
            break;
          }
        } else {
          for (let j in dropdownDepartmentList.value[i]) {
            if (
              dropdownDepartmentList.value[i][j].value ===
              store.getResultEmployee.info.departmentId
            ) {
              departmentNameSelect.value[i] =
                dropdownDepartmentList.value[i][j].value;
              for (let l = parseInt(i) - 1; l >= 0; l--) {
                departmentNameSelect.value[l] = newTarget
                  ? getParentIdLoop(newTarget)
                  : getParentIdLoop(
                      dropdownDepartmentList.value[i][j].parentId
                    );
              }
              break;
            }
          }
        }
      }

      document.querySelector("body").classList.remove("loading");
    };

    const callStoreDropdownDepartment = async () => {
      document.querySelector("body").classList.add("loading");
      storeDropdowns.dropdownDepartmentParam.companyId = companyIdModel.value;
      await storeDropdowns.actionGetDropdownDepartmentAsync();
      dropdownCompanyList.value = storeDropdowns.resultDropdownCompany.infos;
      document.querySelector("body").classList.remove("loading");
      // departmentList.value = [[], [], []];
      // const getDropdownDepartment =
      //   storeDropdowns.resultDropdownDepartment.infos;
      // let allDropdownDepartmentParentId = [];
      // let result = ref([]);
      // let noneThird = false;

      // if (getDropdownDepartment.length < 1) {
      //   return;
      // }

      // getDropdownDepartment.forEach((e) => {
      //   allDropdownDepartmentParentId.push(e.parentId);
      // });

      // getDropdownDepartment.forEach((e) => {
      //   if (allDropdownDepartmentParentId.indexOf(e.value) > 0) {
      //     result.value.push(e);
      //   } else {
      //     departmentList.value[2].push(e);
      //   }
      // });

      // const checkSecond = () => {
      //   departmentList.value[1] = departmentList.value[2];
      //   departmentList.value[2] = [];
      //   noneThird = true;
      // };

      // if (result.value.length !== 0) {
      //   departmentList.value[0] = [result.value.shift()];
      //   departmentList.value[1] = result.value;
      // }

      // if (departmentList.value[0].length === 0) {
      //   if (departmentList.value[1].length === 0) checkSecond();
      //   departmentList.value[0] = departmentList.value[1];
      //   departmentList.value[1] = [];
      // } else {
      //   if (departmentList.value[1].length === 0) {
      //     checkSecond();
      //   }
      // }

      // if (
      //   store.resultEmployee.info.departmentName ===
      //   [...departmentList.value[0]][0].text
      // ) {
      //   departmentAModel.value = [...departmentList.value[0]][0].value;
      // } else {
      //   departmentAModel.value = "none";
      // }
      // departmentList.value[1].forEach((e) => {
      //   if (e.text === store.resultEmployee.info.departmentName) {
      //     departmentBModel.value = e.value;
      //   }
      // });
      // if (!noneThird) {
      //   departmentList.value[2].forEach((e) => {
      //     if (e.text === store.resultEmployee.info.departmentName) {
      //       departmentCModel.value = e.value;
      //     }
      //   });
      // }
    };

    // watch(departmentAModel, () => {
    //   if (departmentAModel.value === "") {
    //     return;
    //   }
    //   if (departmentAModel.value != "none") {
    //     store.putData.departmentId = departmentAModel.value;
    //     departmentBModel.value = "none";
    //     departmentCModel.value = "none";
    //   }
    // });

    // watch(departmentBModel, () => {
    //   if (departmentBModel.value === "") {
    //     return;
    //   }
    //   if (departmentBModel.value != "none") {
    //     store.putData.departmentId = departmentBModel.value;
    //     departmentAModel.value = "none";
    //     departmentCModel.value = "none";
    //   }
    // });

    // watch(departmentCModel, () => {
    //   if (departmentCModel.value === "") {
    //     return;
    //   }
    //   if (departmentCModel.value != "none") {
    //     store.putData.departmentId = departmentCModel.value;
    //     departmentAModel.value = "none";
    //     departmentBModel.value = "none";
    //   }
    // });

    const callStoreDropdownPermission = async () => {
      await storeDropdowns.actionGetDropdownPermissionAsync();
      dropdownPermission.value = storeDropdowns.resultDropdownPermission.infos;
      permissionValue.value = store.resultEmployee.info.permissionId;
    };

    const callStoreDropdownFlowRole = async () => {
      await storeDropdowns.actionGetDropdownFlowRoleAsync();
      dropdownFlowRole.value = storeDropdowns.resultDropdownFlowRole.infos;
    };

    const callStoreEmployeeFlowRole = async (
      employeeId = "",
      situation = false
    ) => {
      storeEmployeeFlowRole.employeeFlowRoleParam.employeeId = employeeId;
      await storeEmployeeFlowRole.actionGetEmployeeFlowRoleAsync();
      dropdownEmployeeFlowRole.value = storeEmployeeFlowRole
        .resultEmployeeFlowRole.infos ?? [0];
      multiples.value = [];
      document.querySelectorAll(".flow_role option").forEach((e) => {
        e.selected = false;
        e.classList.remove("d_none");
      });

      if (situation) {
        if (storeEmployeeFlowRole.resultEmployeeFlowRole.infos) {
          dropdownFlowRole.value.forEach((e) => {
            storeEmployeeFlowRole.resultEmployeeFlowRole.infos.forEach((f) => {
              if (e.value === f) {
                multipleValue.value.push(f);
                multiples.value.push(
                  document
                    .querySelectorAll(`.flow_role option[value='${f}']`)[0]
                    .getAttribute("data-text")
                );
                document
                  .querySelectorAll(`.flow_role option[value='${f}']`)[0]
                  .classList.add("d_real_none");
              }
            });
          });
        }
      }
      store.putData.employeeFlowRoles = multipleValue.value;
    };

    const getDepartmentTreeData = (data) => {
      dropdownDepartmentList.value = data;
      let i = data.length;
      while (i--) i === 0 ? null : departmentNameSelect.value.push(null);
    };

    const backEvent = () => {
      // const backStage =
      //   router.options.history.state.back === "/EmployeeList"
      //     ? "EmployeeList"
      //     : "WorkflowRecord";
      router.push({ name: "EmployeeList" });
    };

    return {
      startDate,
      endDate,
      employeeBirthday,
      multiples,
      store,
      dropdownCompanyList,
      dropdownEmployeeFlowRole,
      dropdownFlowRole,
      dropdownPermission,
      companyIdModel,
      departmentAModel,
      departmentBModel,
      departmentCModel,
      departmentList,
      permissionValue,
      multipleValue,
      stringIsFreeClock,
      isFreeClockSwitch,
      dropdownClocktimeList,
      dropdownShiftTypeList,
      dropdownComputeLeaveTypeList,
      dropdownDepartmentList,
      departmentNameSelect,
      storeGet,
      storeGetFilaA,
      fileName,
      format,
      multipleEvent,
      getDepartmentTreeData,
      backEvent,
    };
  },
};
</script>
