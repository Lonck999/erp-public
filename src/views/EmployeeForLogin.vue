<template>
  <div class="content_box">
    <UserInformation />
    <p class="out_title">{{ title }}</p>
    <div class="content_main mt_0 stop_eventForm">
      <div class="label_form">
        <div class="text_box fullup">
          <label class="text_main">
            <input
              type="text"
              required
              v-model="store.resultEmployeeForLogin.info.companyName"
            />
            <b class="title">公司名稱</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              required
              v-model="store.resultEmployeeForLogin.info.shiftTypeName"
            />
            <b class="title">工時制度</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              required
              v-model="store.resultEmployeeForLogin.info.computeLeaveTypeName"
            />
            <b class="title">特休請領制度</b>
          </label>
        </div>
        <div class="text_box full">
          <label class="text_main">
            <input
              type="text"
              required
              v-model="store.resultEmployeeForLogin.info.clockTime"
            />
            <b class="title">上班時段</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              required
              v-model="store.resultEmployeeForLogin.info.employeeName"
            />
            <b class="title">姓名</b>
          </label>
        </div>
        <div class="text_box" v-if="store.resultEmployeeForLogin.info.employeeEnglishName">
          <label class="text_main">
            <input
              required
              type="text"
              v-model="store.resultEmployeeForLogin.info.employeeEnglishName"
            />
            <b class="title">英文姓名</b>
          </label>
        </div>
      </div>
      <p class="moses_line"></p>
      <div class="label_form">
        <div class="department_box">
          <template
            v-for="(data, id) in store.resultEmployeeForLogin.info.department"
            :key="id"
          >
            <div class="text_box">
              <label class="text_main">
                <input required type="text" :value="data" />
                <b class="title">
                  部門
                  <template
                    v-if="
                      store.resultEmployeeForLogin?.info?.department?.length > 1
                    "
                  >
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
              <input
                type="text"
                required
                v-model="store.resultEmployeeForLogin.info.jobTitle"
              />
              <b class="title">職稱</b>
            </label>
          </div>
          <div class="text_box">
            <label class="text_main">
              <input
                type="text"
                required
                v-model="store.resultEmployeeForLogin.info.employeeCode"
              />
              <b class="title">員編</b>
            </label>
          </div>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              required
              v-model="store.resultEmployeeForLogin.info.startDate"
            />
            <b class="title">到職日</b>
          </label>
        </div>
        <div class="text_box" v-if="store.resultEmployeeForLogin.info.endDate">
          <label class="text_main">
            <input
              type="text"
              required
              v-model="store.resultEmployeeForLogin.info.endDate"
            />
            <b class="title">離職日</b>
          </label>
        </div>
      </div>
      <p class="moses_line" v-if="store.resultEmployeeForLogin.info.leaderInfo"></p>
      <div class="label_form" v-if="store.resultEmployeeForLogin.info.leaderInfo">
        <div class="department_box">
          <div class="text_box">
            <label class="text_main">
              <input type="text" :value="store.resultEmployeeForLogin.info?.leaderInfo?.leaderCompanyName" />
              <b class="title">直屬主管-公司名稱</b>
            </label>
          </div>
          <template
            v-for="(data, id) in store.resultEmployeeForLogin.info?.leaderInfo?.leaderDepartmentInfos"
            :key="id"
          >
            <div class="text_box">
              <label class="text_main">
                <input required type="text" :value="data.departmentName" />
                <b class="title">
                  直屬主管-部門{{ id + 1 }}
                </b>
              </label>
            </div>
          </template>
        </div>
          <div class="text_box" v-if="store.resultEmployeeForLogin.info.leaderInfo">
            <label class="text_main">
              <input type="text" :value="store.resultEmployeeForLogin.info?.leaderInfo?.leaderEmployeeName" />
              <b class="title">直屬主管</b>
            </label>
          </div>
      </div>
      <p class="moses_line"></p>
      <div class="label_form">
        <div class="text_box">
            <label class="text_main">
              <input type="text" :value="store.resultEmployeeForLogin.info?.countryName" />
              <b class="title">國別</b>
            </label>
          </div>
        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              required
              v-model="store.resultEmployeeForLogin.info.employeeBirthday"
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
                name="gender"
                required
                v-model="store.resultEmployeeForLogin.info.gender"
              />
              <b></b>
              男
            </label>
            <label>
              <input
                type="radio"
                value="女"
                name="gender"
                required
                v-model="store.resultEmployeeForLogin.info.gender"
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
              v-model="store.resultEmployeeForLogin.info.employeePhone"
            />
            <b class="title">公司電話</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              required
              v-model="store.resultEmployeeForLogin.info.employeeCellphone"
            />
            <b class="title">手機</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              name="employeeEmail"
              type="email"
              required
              v-model="store.resultEmployeeForLogin.info.employeeEmail"
            />
            <b class="title">E-mail</b>
          </label>
        </div>
        <div class="text_box fullup" v-if="store.resultEmployeeForLogin.info.employeeAddress">
          <label class="text_main">
            <input
              type="text"
              required
              v-model="store.resultEmployeeForLogin.info.employeeAddress"
            />
            <b class="title">戶籍地址</b>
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
              v-model="store.resultEmployeeForLogin.info.employeeAccount"
              name="employeeAccount"
            />
            <b class="title">帳號</b>
          </label>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              type="text"
              required
              v-model="store.resultEmployeeForLogin.info.permissionName"
              name="employeeAccount"
            />
            <b class="title">權限群組</b>
          </label>
        </div>
        <div
          v-if="store.resultEmployeeForLogin.info.flowRole?.length > 0"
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
                v-for="(multiple, id) in store.resultEmployeeForLogin.info
                  .flowRole"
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
                name="stringIsFreeClock"
                :value="false"
                required
                v-model="store.resultEmployeeForLogin.info.isFreeClock"
              />
              <b></b>
              是
            </label>
            <label>
              <input
                type="radio"
                name="stringIsFreeClock"
                :value="true"
                required
                v-model="store.resultEmployeeForLogin.info.isFreeClock"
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
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted } from "vue";
import { useRouter } from "vue-router";
import UserInformation from "@/components/UserInformation.vue";
import Svg from "@/components/ShowSvg.vue";
import { useStoreEmployee } from "@/store/employee";

export default {
  props: {
    title: String,
  },
  components: {
    UserInformation,
    Svg,
  },
  setup(props) {
    /* ======== API與驗證相關 ========= */

    const store = useStoreEmployee();
    const router = useRouter();
    let erpUserInfo = null;

    /* ======== 0418檔案上傳相關 ========= */
    const storeGet = ref();
    const storeGetFilaA = ref();

    onUnmounted(()=>{
      store.$reset();
    })

    onMounted(async () => {
      document.querySelector("body").classList.add("loading");
      erpUserInfo = JSON.parse(localStorage.getItem("erpUserInfo"));
      await store.actionGetEmployeeForLoginAsync();
      store.resultEmployeeForLogin.info.department =
        store.resultEmployeeForLogin.info.department.reverse();
      if(store.resultEmployeeForLogin.info.leaderInfo?.leaderDepartmentInfos){
        store.resultEmployeeForLogin.info.leaderInfo.leaderDepartmentInfos.reverse();
      }

      // storeGet.value = store.resultEmployeeForLogin.info;
      // storeGetFilaA.value =
      //   storeGet.value?.offerLetterFile?.split(".")[
      //     storeGet.value?.offerLetterFile?.split(".").length - 1
      //   ];
      document.querySelector("body").classList.remove("loading");
    });

    return {
      store,
      storeGet,
      storeGetFilaA,
    };
  },
};
</script>
