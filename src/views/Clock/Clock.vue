<template>
  <LightBox
    @closeLightBox="closeLightBox"
    :lightBoxSwitch="lightBoxSwitch"
    :small="true"
    :showCloseBtn="false"
    class="clock_jump"
    :class="{ abnormal: !abnormal }"
  >
    <div class="clock_main" v-if="abnormal">
      <div class="clock_big">
        <img src="@/assets/img/clock/checkIn.svg" />
        <p>{{ clockType ? "上班" : "下班" }}打卡成功</p>
      </div>
      <div class="info">
        <p class="text" v-if="ipAddress">
          {{ ipAddress }}
        </p>
        <p class="data">
          {{ clockTime.year }}/{{ clockTime.month }}/{{ clockTime.date }}
          {{ clockTime.cnDate }}
        </p>
        <p class="time">{{ clockTime.hour }}:{{ clockTime.min }}</p>
      </div>
      <div class="btn_box jcc">
        <button class="btn gray l_size long_size" @click="closeLightBox">
          關閉
        </button>
      </div>
    </div>
    <div class="clock_main" v-else>
      <div class="clock_big">
        <template v-if="reason.showBtn">
          <div class="img">
            <img src="@/assets/img/clock/error.svg" class="bg" />
            <img src="@/assets/img/clock/error_in.svg" class="mark" />
          </div>
          <p>打卡過早/過晚</p>
        </template>
        <template v-else>
          <div class="img">
            <img src="@/assets/img/clock/error.svg" class="bg" />
            <img src="@/assets/img/clock/error_in.svg" class="mark" />
          </div>
          <p>{{ clockType ? "上班" : "下班" }}打卡異常</p>
        </template>
      </div>
      <div class="info">
        <p class="text">
          {{
            clockType
              ? storeClock.clockInfo.clockInErrorMessage
              : storeClock.clockInfo.clockOutErrorMessage
          }}
          <!-- 現在非公司正常營業時間，系統考勤打卡服務關閉中！<br />是否前往補卡作業? -->
        </p>
      </div>
      <template v-if="reason.showBtn">
        <div class="select_box">
          <label class="select_main m_size">
            <select
              required
              v-model="abnormalData.abnormalValue"
              @change="abnormalData.abnormalSelectEvent"
            >
              <option value="another">自行填寫</option>
              <template v-if="abnormalData.isFormatEarlyLateAlert">
                <template
                  v-for="(item, id) in abnormalData.abnormalSelect"
                  :key="id"
                >
                  <option :value="item.optionText">
                    {{ item.optionText }}
                  </option>
                </template>
              </template>
            </select>
            <b class="title">填寫原因</b>
            <Svg name="arrow_b"></Svg>
          </label>
        </div>
        <div
          class="textarea_box full"
          v-if="abnormalData.abnormalValue === 'another'"
        >
          <label>
            <textarea
              name="overtimeRemark"
              cols="30"
              rows="10"
              v-model="storeClock.putClockRemarkParam.remark"
              maxlength="10"
            />

            <b class="title">填寫異常原因</b>
            <span class="textCount">
              {{ storeClock.putClockRemarkParam.remark.length ?? 0 }} / 10</span
            >
          </label>
        </div>
        <div class="btn_box jcc">
          <button
            class="btn gray l_size"
            :class="{
              disabled: storeClock.putClockRemarkParam.remark.length <= 0,
            }"
            @click="sendReason"
          >
            送出
          </button>
        </div>

        <p class="or" v-if="OvertimePermission"></p>
      </template>
      <div class="btn_box ffc aic">
        <template v-if="isLatePenalty"></template>
        <template v-if="reason.showBtn">
          <!-- <a
            href="javascript:;"
            class="btn yellow l_size long_size"
            @click="(lightBoxSwitch = false), (reason.lightBox = true)"
          >
            <img src="@/assets/img/icon/add.svg" />填寫原因
          </a> -->
          <router-link
            v-if="OvertimePermission"
            :to="{
              name: 'OvertimeAdd',
            }"
            class="btn yellow l_size long_size"
          >
            <img src="@/assets/img/icon/add.svg" />申請加班
          </router-link>
        </template>
        <template v-else-if="!isLatePenalty && !reason.showBtn">
          <router-link
            v-if="compensatePermission"
            :to="{
              name: 'Compensate',
              params: { type: `${clockType ? 'IN' : 'OUT'}` },
            }"
            class="btn yellow l_size long_size"
          >
            <img src="@/assets/img/icon/add.svg" />補卡申請
          </router-link>
          <router-link
            v-if="dayOffPermission"
            :to="{
              name: 'DayOffAdd',
            }"
            class="btn yellow l_size long_size"
          >
            <img src="@/assets/img/icon/add.svg" />請假申請
          </router-link>
        </template>
        <!-- <a
          @click="forWork.event(clockType ? 'IN' : 'OUT')"
          href="javascript:;"
          v-if="compensatePermission"
          class="btn yellow l_size long_size"
        >
          <img src="@/assets/img/icon/add.svg" />
          因公{{ clockType ? "遲到" : "早退" }}
        </a> -->
        <button
          class="btn gray l_size long_size"
          @click="closeLightBox"
          v-if="!reason.showBtn"
        >
          關閉
        </button>
      </div>
    </div>
  </LightBox>
  <LightBox :lightBoxSwitch="reason.lightBox" class="small">
    <div class="light_remind_text normal">
      <p><img src="@/assets/img/icon/warning.svg" /></p>
      <div class="light_box_title">打卡異常</div>

      <div class="select_box">
        <label class="select_main m_size">
          <select
            required
            v-model="abnormalData.abnormalValue"
            @change="abnormalData.abnormalSelectEvent"
          >
            <option value="another">自行填寫</option>
            <template v-if="abnormalData.isFormatEarlyLateAlert">
              <template
                v-for="(item, id) in abnormalData.abnormalSelect"
                :key="id"
              >
                <option :value="item.optionText">
                  {{ item.optionText }}
                </option>
              </template>
            </template>
          </select>
          <b class="title">填寫原因</b>
          <Svg name="arrow_b"></Svg>
        </label>
      </div>

      <div
        class="textarea_box full mt_1d5rem"
        v-if="abnormalData.abnormalValue === 'another'"
      >
        <label>
          <textarea
            name="overtimeRemark"
            cols="30"
            rows="10"
            v-model="storeClock.putClockRemarkParam.remark"
            maxlength="10"
          />

          <b class="title">填寫異常原因</b>
          <span class="textCount">
            {{ storeClock.putClockRemarkParam.remark.length ?? 0 }} / 10</span
          >
        </label>
      </div>
    </div>
    <div class="btn_box jcc">
      <button
        class="btn gray l_size"
        :class="{ disabled: storeClock.putClockRemarkParam.remark.length <= 0 }"
        @click="sendReason"
      >
        送出
      </button>
    </div>
  </LightBox>
  <LightBox :lightBoxSwitch="remindLightBoxSwitch" :small="true" :phoneFull="true">
    <div class="light_remind_text normal pb0">
      <img src="@/assets/img/icon/warning.svg" />
      <p>
        {{ storeClock.resultErrorMessage }}
      </p>
    </div>
    <template v-if="isGpsError">
      <div class="table_box scroll clock">
        <table>
          <thead>
            <tr>
              <th class="tc">打卡座標</th>
              <th :colspan="clockAddressesData?.length">可打卡地點</th>
            </tr>
          </thead>
          <tbody>
            <tr class="size_80">
              <td class="tc" data-name="打卡座標" v-if="storeClock.postClockInParam.lng && storeClock.postClockInParam.lat && clockType">
                {{ storeClock.postClockInParam.lng }} ,
                {{ storeClock.postClockInParam.lat }}
              </td>
              <td class="tc" data-name="打卡座標" v-else-if="storeClock.postClockOutParam.lng && storeClock.postClockOutParam.lat && !clockType">
                {{ storeClock.postClockOutParam.lng }} ,
                {{ storeClock.postClockOutParam.lat }}
              </td>
              <td class="tc" v-else>無座標</td>
              <template v-for="(data,id) in clockAddressesData" :key="id">
                <td :data-name="id === 0 ? '可打卡地點':''">{{ data }}</td>
              </template>
            </tr>
          </tbody>
        </table>
      </div>
    </template>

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
  <LightBox :lightBoxSwitch="forWork.clockAmendLightBoxSwitch" :small="true">
    <div class="light_remind_text normal">
      <img
        src="@/assets/img/icon/check-mark.svg"
        v-if="forWork.res?.data?.status"
      />
      <img src="@/assets/img/icon/warning.svg" v-else />
      <p>
        {{ forWork.text }}
      </p>
    </div>
    <div class="btn_box jcc">
      <a
        href="javascript:;"
        class="btn deep l_size long_size"
        @click="forWork.clockAmendLightBoxSwitch = false"
      >
        關閉
      </a>
    </div>
  </LightBox>

  <div class="content_box">
    <UserInformation />
    <div class="clock_box">
      <div class="time">
        <p>
          {{ store.systemTime.year }}/ {{ store.systemTime.month }}/
          {{ store.systemTime.date }} {{ store.systemTime.cnDate }}
        </p>
        <h2>
          {{ store.systemTime.hour }}:{{ store.systemTime.min }}:{{
            store.systemTime.sec
          }}
        </h2>
      </div>
      <div class="punch_box">
        <div class="punch">
          <span></span>
          <div class="info">
            <div class="title">
              上班打卡
              <span :class="clockMessage.clockIn === '異常' ? 'error' : null">{{
                clockMessage.clockIn
              }}</span>
            </div>
            <div class="time">
              <div>
                <p>
                  {{ store.systemTime.year }}/ {{ store.systemTime.month }}/
                  {{ store.systemTime.date }} {{ store.systemTime.cnDate }}
                </p>
              </div>
              <p>
                {{ storeClock.clockInfo.clockInTime[0] }}<b>：</b
                >{{ storeClock.clockInfo.clockInTime[1] }}
              </p>
            </div>
          </div>
          <button v-if="isFreeClock" class="stop_event">免打卡</button>
          <button
            v-else
            @click="getGPS('clockIn')"
            :class="{ stop_event: storeClock.resultClock?.info?.clockInDate }"
          >
            上班打卡
          </button>
        </div>
        <div class="punch pm">
          <span></span>
          <div class="info">
            <div class="title">
              下班打卡
              <span
                :class="clockMessage.clockOut === '異常' ? 'error' : null"
                >{{ clockMessage.clockOut }}</span
              >
            </div>
            <div class="time">
              <div>
                <p>
                  {{ store.systemTime.year }}/ {{ store.systemTime.month }}/
                  {{ store.systemTime.date }} {{ store.systemTime.cnDate }}
                </p>
              </div>
              <p>
                {{ storeClock.clockInfo.clockOutTime[0] }}<b>：</b
                >{{ storeClock.clockInfo.clockOutTime[1] }}
              </p>
            </div>
          </div>
          <button v-if="isFreeClock" class="stop_event">免打卡</button>
          <button v-else @click="getGPS('clockOut')">下班打卡</button>
        </div>
      </div>
    </div>
  </div>
  <!-- <template v-if="isMe">
    座標:{{ currPos.lat }},{{ currPos.lng }}
  </template> -->

  <!-- 目標座標:{{ otherPos.lat }},{{ otherPos.lng }}<br />
  距離:{{ dis.toFixed(2) }}公尺 -->
</template>

<script>
import { ref, onMounted, computed, onUnmounted } from "vue";
import "@/assets/scss/clock.scss";
import UserInformation from "@/components/UserInformation.vue";
import LightBox from "@/components/LightBox.vue";
import Svg from "@/components/ShowSvg.vue";
import { useStoreAccount } from "@/store/account";
import { useStoreClock } from "@/store/clock";
import { useStoreCompanyOption } from "@/store/companyOptionDetail";
import { useGeolocation, routeInfo } from "@/assets/js/common.js";
import { useRoute } from "vue-router";
import dayjs from "dayjs";
import { Loader } from "@googlemaps/js-api-loader";

export default {
  components: { UserInformation, LightBox, Svg },
  setup() {
    // ======== API相關 ========
    const compensatePermission = computed(
      () =>
        routeInfo.value.find((item) => item.menuName === "CompensateList")
          ?.isCreate
    );
    const dayOffPermission = computed(
      () =>
        routeInfo.value.find((item) => item.menuName === "DayOffList")?.isCreate
    );
    const OvertimePermission = computed(
      () =>
        routeInfo.value.find((item) => item.menuName === "OvertimeList")
          ?.isCreate
    );
    const isLatePenalty = computed(
      () => JSON.parse(localStorage.getItem("erpUserInfo")).isLatePenalty
    );
    const isFreeClock = computed(
      () => JSON.parse(localStorage.getItem("erpUserInfo")).isFreeClock
    );
    // const isMe = computed(
    //   () => JSON.parse(localStorage.getItem("erpUserInfo")).employeeCode === "A123456789"
    // );

    const store = useStoreAccount();
    const storeClock = useStoreClock();
    const storeOption = useStoreCompanyOption();
    const route = useRoute();
    const coords = useGeolocation();
    const otherPos = ref({
      lat: 0,
      lng: 0,
    });

    const currPos = computed(() => ({
      // lat: 25.046534080067413,
      // lng: 121.51609567087651,

      // lat: 25.0312465,
      // lng: 121.5492796,
      lat: coords.coords.value.latitude,
      lng: coords.coords.value.longitude,
    }));

    let erpUserInfo = null;
    let ipAddress = ref("");
    let employeeCode;
    let dis = ref(0);
    let overScope = true;

    const clockRender = async (situation) => {
      document.querySelector("body").classList.add("loading");
      await storeClock.actionGetClockAsync();
      if (!skip) {
        if (situation === "clockIn") {
          const shortName = storeClock.resultClock.info;
          abnormal.value = shortName?.isClockIn;
          clockTime.value = {
            year: shortName.clockInDate
              ? dayjs(shortName.clockInDate).year()
              : "",
            month: shortName.clockInDate
              ? store.addZero(dayjs(shortName.clockInDate).month() + 1)
              : "",
            date: shortName.clockInDate
              ? store.addZero(dayjs(shortName.clockInDate).date())
              : "",
            cnDate: shortName.clockInDate
              ? `星期${store.week[dayjs(shortName.clockInDate).day()]}`
              : "",
            hour: shortName.clockInDate
              ? store.addZero(dayjs(shortName.clockInDate).hour())
              : "",
            min: shortName.clockInDate
              ? store.addZero(dayjs(shortName.clockInDate).minute())
              : "",
          };
        }

        if (situation === "clockOut") {
          const shortName = storeClock.resultClock.info;
          abnormal.value = shortName?.isClockOut;
          clockTime.value = {
            year: shortName.clockOutDate
              ? dayjs(shortName.clockOutDate).year()
              : "",
            month: shortName.clockOutDate
              ? store.addZero(dayjs(shortName.clockOutDate).month() + 1)
              : "",
            date: shortName.clockOutDate
              ? store.addZero(dayjs(shortName.clockOutDate).date())
              : "",
            cnDate: shortName.clockOutDate
              ? `星期${store.week[dayjs(shortName.clockOutDate).day()]}`
              : "",
            hour: shortName.clockOutDate
              ? store.addZero(dayjs(shortName.clockOutDate).hour())
              : "",
            min: shortName.clockOutDate
              ? store.addZero(dayjs(shortName.clockOutDate).minute())
              : "",
          };
        }
      } else {
        abnormal.value = false;
      }

      if (storeClock.clockInfo.clockInTime[0] === "Invalid Date")
        storeClock.clockInfo.clockInTime = ["--", "--"];
      if (storeClock.clockInfo.clockOutTime[0] === "Invalid Date")
        storeClock.clockInfo.clockOutTime = ["--", "--"];
      if (storeClock.resultClock.info) {
        clockMessage.value.clockIn = storeClock.resultClock.info.clockInMessage;
        clockMessage.value.clockOut =
          storeClock.resultClock.info.clockOutMessage;
      }
      document.querySelector("body").classList.remove("loading");
    };

    const haversineDistance = (pos1, pos2) => {
      // 三☆角☆函☆數
      const R = 3958.8;
      const rlat1 = pos1.lat * (Math.PI / 180);
      const rlat2 = pos2.lat * (Math.PI / 180);
      const difflat = rlat2 - rlat1;
      const difflon = (pos2.lng - pos1.lng) * (Math.PI / 180);
      const d =
        2 *
        R *
        Math.asin(
          Math.sqrt(
            Math.sin(difflat / 2) * Math.sin(difflat / 2) +
              Math.cos(rlat1) *
                Math.cos(rlat2) *
                Math.sin(difflon / 2) *
                Math.sin(difflon / 2)
          )
        );
      return d * 1.609344 * 1000;
    };

    onUnmounted(()=>{
      store.$reset();
      storeOption.$reset();
      storeClock.$reset();
    })

    onMounted(async () => {
      erpUserInfo = JSON.parse(localStorage.getItem("erpUserInfo"));
      employeeCode = erpUserInfo.employeeCode;

      document.querySelector("body").classList.add("loading");
      await store.actionGetCurrentTimeAsync();
      store.actionGetSystemTimeAsync();
      const clock = setInterval(() => {
        store.resultCurrentTime = dayjs();
        store.actionGetSystemTimeAsync();
        if (route.name !== "Clock") {
          clearInterval(clock);
        }
      }, 1000);

      storeClock.getClockParam.companyId = erpUserInfo.companyId;
      storeClock.getClockParam.departmentId = erpUserInfo.departmentId;
      storeClock.getClockParam.employeeId = erpUserInfo.employeeId;
      storeClock.getClockParam.searchYear = parseInt(store.systemTime.year);
      storeClock.getClockParam.searchMonth = parseInt(store.systemTime.month);
      storeClock.getClockParam.searchDate = `${parseInt(
        store.systemTime.year
      )}-${parseInt(store.systemTime.month)}-${parseInt(
        store.systemTime.date
      )}`;

      // await Promise.all([clockRender(), storeClock.actionGetGoogleKey()]);
      document.querySelector("body").classList.add("loading");
      await clockRender();
      await storeClock.actionGetGoogleKey();
      document.querySelector("body").classList.add("loading");

      storeOption.getCompanyOptionParam.companyId = JSON.parse(
        localStorage.getItem("erpUserInfo")
      ).companyId;
      storeOption.getCompanyOptionParam.systemOptionId = 1;
      document.querySelector("body").classList.add("loading");
      await storeOption.actionGetCompanyOptionAsync();
      abnormalData.value.abnormalSelect = storeOption.resultDataBox.infos;
      document.querySelector("body").classList.remove("loading");
    });

    // ======== 畫面相關 ========
    const reason = ref({
      lightBox: false,
      showBtn: false,
    });
    const remindLightBoxSwitch = ref(false);
    let lightBoxSwitch = ref(false);
    let abnormal = ref(false);
    let clockType = ref(false);
    let clockTime = ref({});
    let clockMessage = ref({
      clockIn: "正常",
      clockOut: "正常",
    });
    let skip = false;
    const isGpsError = ref(false);
    const clockAddressesData = ref(JSON.parse(localStorage.getItem("erpUserInfo"))?.clockAddresses?.map((item)=> item.address))

    const getGPS = (situation) => {
      if (lightBoxSwitch.value) return;
      let gd;
      const loader = new Loader({
        apiKey: "AIzaREDACTED",
        // apiKey: storeClock.resultGoogleKey.info,
      });

      const codeAddress = async (address, allowableMeter) => {
        await gd.geocode({ address: address }, function (results, status) {
          if (status == "OK") {
            otherPos.value.lat = results[0].geometry.location.lat();
            otherPos.value.lng = results[0].geometry.location.lng();
            dis.value = haversineDistance(currPos.value, otherPos.value);
            if (dis.value <= allowableMeter) {
              overScope = false;
            }
          }
        });
      };

      loader.load().then(async () => {
        gd = new google.maps.Geocoder();
        for (let i in erpUserInfo.clockAddresses) {
          await codeAddress(
            erpUserInfo.clockAddresses[i].address,
            erpUserInfo.clockAddresses[i].allowableMeter
          );
          // codeAddress("臺北市南港區經貿二路2號南港展覽館2館");
        }
        return send(situation);
      });
    };

    const send = async (situation) => {
      document.querySelector("body").classList.add("loading");
      await store.actionGetEncrypt();
      if (situation === "clockIn") {
        clockType.value = true;
        if (
          JSON.parse(localStorage.getItem("erpUserInfo")).isClockAnywhere === true
        ) {
          storeClock.postClockInParam.clockGps = store.resultClockGps;
        } else {
          storeClock.postClockInParam.clockGps = overScope
            ? ""
            : store.resultClockGps;
        }

        storeClock.postClockInParam.lng = currPos.value.lng;
        storeClock.postClockInParam.lat = currPos.value.lat;
        await storeClock.actionPostClockInAsync();
        skip = storeClock.clockInfo.clockInErrorMessage;
        ipAddress.value = storeClock.clockInfo.info?.remoteIp;
      } else if (situation === "clockOut") {
        clockType.value = false;
        if (
          JSON.parse(localStorage.getItem("erpUserInfo")).isClockAnywhere === true
        ) {
          storeClock.postClockOutParam.clockGps = store.resultClockGps;
        } else {
          storeClock.postClockOutParam.clockGps = overScope
            ? ""
            : store.resultClockGps;
        }

        storeClock.postClockOutParam.lng = currPos.value.lng;
        storeClock.postClockOutParam.lat = currPos.value.lat;

        await storeClock.actionPostClockOutAsync();
        skip = storeClock.clockInfo.clockOutErrorMessage;
        ipAddress.value = storeClock.clockInfo.info?.remoteIp;
      }
      document.querySelector("body").classList.remove("loading");
      if (situation === "clockOut" && !storeClock.resultClock.info) {
        return (remindLightBoxSwitch.value = true);
      }

      if (skip) {
        if (storeClock.clockInfo?.remark === "0707") {
          reason.value.showBtn = true;
          lightBoxSwitch.value = true;
          isGpsError.value = false;
          return await clockRender(situation);
        } else if (storeClock.clockInfo?.remark === "0703") {
          reason.value.showBtn = false;
          isGpsError.value = true;
        } else {
          reason.value.showBtn = false;
          isGpsError.value = false;
        }
        return (remindLightBoxSwitch.value = true);
      } else {
        reason.value.showBtn = false;
        isGpsError.value = false;
      }
      await clockRender(situation);
      // 下班也會顯示填寫原因
      // if (
      //   (storeClock.resultClock.info.isEarly &&
      //     !storeClock.resultClock.info.earlyRemark) ||
      //   storeClock.resultClock.info.isLate
      // ) {
      //   reason.value.showBtn = true;
      // }
      lightBoxSwitch.value = true;
    };

    const closeLightBox = () => (lightBoxSwitch.value = false);

    const sendReason = async () => {
      document.querySelector("body").classList.add("loading");
      await storeClock.actionGetClockAsync();
      storeClock.putClockRemarkParam.clockId =
        storeClock.resultClock.info.clockId;
      if (storeClock.resultClock.info.isEarly && clockType.value) {
        storeClock.putClockRemarkParam.clockType = "IN";
      } else if (storeClock.resultClock.info.isLate && !clockType.value) {
        storeClock.putClockRemarkParam.clockType = "OUT";
      }

      lightBoxSwitch.value = false;
      await storeClock.actionPutClockRemarkAsync();
      if (storeClock.resultErrorMessage !== "") {
        remindLightBoxSwitch.value = true;
      } else {
        reason.value.showBtn = false;
      }
      await clockRender()
      document.querySelector("body").classList.remove("loading");
    };

    const abnormalData = ref({
      isFormatEarlyLateAlert: JSON.parse(localStorage.getItem("erpUserInfo"))
        .isFormatEarlyLateAlert,
      abnormalValue: "another",
      abnormalSelect: [],
      abnormalSelectEvent: () => {
        storeClock.putClockRemarkParam.remark =
          abnormalData.value.abnormalValue === "another"
            ? ""
            : abnormalData.value.abnormalValue;
      },
    });

    const forWork = ref({
      res: "",
      clockAmendLightBoxSwitch: false,
      text: "",
      event: async (situation) => {
        storeClock.postClockAmendParam = {
          clockAmendType: situation,
          clockDate: new Date().toLocaleDateString(),
          clockAmendRemark: `因公${situation === "IN" ? "遲到" : "早退"}`,
          employeeId: null,
          clockAmendTime: null,
          isBusiness: true,
        };
        forWork.value.res = await storeClock.actionPostClockAmendAsync();
        lightBoxSwitch.value = false;

        if (!forWork.value.res.data.status) {
          forWork.value.text =
            forWork.value.res.data.errorMessage === ""
              ? "系統錯誤"
              : forWork.value.res.data.errorMessage;
        } else {
          forWork.value.text = `因公${
            situation === "IN" ? "遲到" : "早退"
          }申請成功`;
        }
        forWork.value.clockAmendLightBoxSwitch = true;
      },
    });

    return {
      lightBoxSwitch,
      abnormal,
      store,
      clockType,
      ipAddress,
      clockTime,
      storeClock,
      currPos,
      otherPos,
      dis,
      clockMessage,
      compensatePermission,
      dayOffPermission,
      reason,
      remindLightBoxSwitch,
      OvertimePermission,
      isLatePenalty,
      abnormalData,
      send,
      closeLightBox,
      sendReason,
      getGPS,
      isFreeClock,
      forWork,
      isGpsError,
      clockAddressesData
    };
  },
};
</script>

<style lang="scss" scoped></style>
