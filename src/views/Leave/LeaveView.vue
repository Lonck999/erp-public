<template>
  <div class="content_box">
    <UserInformation />
    <p class="out_title">{{ title }}</p>
    <div class="stop_event">
      <div class="content_main mt_0">
        <div class="label_form">
          <div class="row_type">
            <div class="row_title d_rwd_none">公司名稱</div>
            <div class="row_content">
              <div class="select_box full">
                <label class="select_main">
                  <select
                    name="companyId"
                    required
                    v-model="store.companyLeaveData.companyId"
                  >
                    <option value="" disabled>請選擇</option>
                    <template v-for="(data, id) in companyList" :key="id">
                      <option :value="data.value">{{ data.text }}</option>
                    </template>
                  </select>
                  <b class="title">公司名稱</b>
                  <Svg name="arrow_b"></Svg>
                </label>
              </div>
            </div>
          </div>
          <div class="row_type">
            <div class="row_title d_rwd_none">假期名稱</div>
            <div class="row_content">
              <div class="text_box full">
                <label class="text_main">
                  <input
                    name="leaveName"
                    type="text"
                    required
                    v-model.trim="store.companyLeaveData.leaveName"
                  />
                  <b class="title">假期名稱</b>
                </label>
              </div>
            </div>
          </div>
          <div class="row_type">
            <div class="row_title d_rwd_none">生效日期</div>
            <div class="row_content">
              <div class="text_box has_icon date full">
                <label class="text_main">
                  <Datepicker
                    class="date_picker_fit"
                    week-start="0"
                    locale="zh-TW"
                    hideOffsetDates
                    autoApply
                    showNowButton
                    nowButtonLabel="TODAY"
                    :clearable="true"
                    :enableTimePicker="false"
                    :format="format"
                    :class="{ haveVal: store.companyLeaveData.effectDate }"
                    v-model="store.companyLeaveData.effectDate"
                  >
                    <template #input-icon>
                      <Svg name="date"></Svg>
                    </template>
                  </Datepicker>
                  <b
                    class="title"
                    :class="{
                      focus: store.companyLeaveData.effectDate,
                    }"
                    >生效日期</b
                  >
                </label>
              </div>
            </div>
          </div>
          <div class="row_type">
            <div class="row_title">給薪方式</div>
            <div class="row_content">
              <div class="radio_box full">
                <div class="radio_main break">
                  <label>
                    <input
                      type="radio"
                      name="leaveSalaryMethod"
                      value="01"
                      required
                      v-model="store.companyLeaveData.leaveSalaryMethod"
                    />
                    <b></b>
                    固定性全薪
                    <span class="c_main f14">如特休</span>
                  </label>
                  <label>
                    <input
                      type="radio"
                      name="leaveSalaryMethod"
                      value="02"
                      required
                      v-model="store.companyLeaveData.leaveSalaryMethod"
                    />
                    <b></b>
                    形成性全薪
                    <span class="c_main f14">如補休、婚假、喪假、產假</span>
                  </label>
                  <label>
                    <input
                      type="radio"
                      name="leaveSalaryMethod"
                      value="03"
                      required
                      v-model="store.companyLeaveData.leaveSalaryMethod"
                    />
                    <b></b>
                    固定性無薪、半薪
                  </label>
                  <label>
                    <input
                      type="radio"
                      name="leaveSalaryMethod"
                      value="04"
                      required
                      v-model="store.companyLeaveData.leaveSalaryMethod"
                    />
                    <b></b>
                    形成性無薪、半薪
                    <span class="c_main f14">如防疫隔離假</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
          <template v-if="store.companyLeaveData.leaveSalaryMethod === '01'">
            <div class="row_type">
              <div class="row_title">假期時數上限</div>
              <div class="row_content">
                <div class="radio_box full">
                  <div class="radio_main break">
                    <div class="mix">
                      <label>
                        <input
                          type="radio"
                          name="leaveHourLimit"
                          value="01"
                          required
                          checked
                          v-model="store.companyLeaveData.leaveHourLimit"
                        />
                        <b></b>
                        套用
                      </label>
                      <div class="select_box">
                        <label class="select_main">
                          <select
                            required
                            v-model="store.companyLeaveData.annualInstitution"
                          >
                            <option value="01">(週年制) 以到職日</option>
                            <option value="02">(歷年制) 以公司年度</option>
                          </select>
                          <Svg name="arrow_b"></Svg>
                        </label>
                      </div>
                      <p>為基準</p>
                      <router-link
                        :to="{ name: 'Parameter', hash: '#year' }"
                        class="c_main linkuse has_icon"
                      >
                        <Svg name="link"></Svg>
                        年度設定
                      </router-link>
                    </div>
                    <div class="mix">
                      <label>
                        <input
                          type="radio"
                          name="leaveHourLimit"
                          value="02"
                          required
                          v-model="store.companyLeaveData.leaveHourLimit"
                        />
                        <b></b>
                        固定給假
                      </label>
                      <div class="text_box w_90">
                        <label class="text_main">
                          <input
                            type="text"
                            required
                            v-model.trim="store.companyLeaveData.giveLeaveHour"
                          />
                        </label>
                      </div>
                      <p>時</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </template>
          <template v-if="store.companyLeaveData.leaveSalaryMethod === '02'">
            <div class="row_type">
              <div class="row_title">假期時數上限</div>
              <div class="row_content">
                <div class="radio_box full">
                  <div class="radio_main break">
                    <div class="mix">
                      <label>
                        <input
                          type="radio"
                          name="leaveHourLimit"
                          value="02"
                          required
                          v-model="store.companyLeaveData.leaveHourLimit"
                        />
                        <b></b>
                        有，
                      </label>
                      <div class="text_box w_90">
                        <label class="text_main">
                          <input
                            type="text"
                            required
                            v-model.trim="store.companyLeaveData.giveLeaveHour"
                          />
                        </label>
                      </div>
                      <p>小時</p>
                    </div>
                    <label>
                      <input
                        type="radio"
                        name="leaveHourLimit"
                        value="03"
                        v-model="store.companyLeaveData.leaveHourLimit"
                      />
                      <b></b>
                      設定選項供申請者選擇
                      <RouterLink
                        v-if="routeLimit_Option?.isRead"
                        :to="{ name: 'OptionList' }"
                        class="c_main linkuse"
                      >
                        選項管理
                      </RouterLink>
                    </label>
                    <div class="mix">
                      <label>
                        <input
                          type="radio"
                          name="leaveHourLimit"
                          value="04"
                          required
                          v-model="store.companyLeaveData.leaveHourLimit"
                        />
                        <b></b>
                        套用申請
                      </label>
                      <div class="select_box">
                        <label class="select_main">
                          <select
                            required
                            v-model="store.companyLeaveData.leaveApplyUse"
                          >
                            <option value="05">加班</option>
                            <option value="08">外出</option>
                          </select>
                          <Svg name="arrow_b"></Svg>
                        </label>
                      </div>
                      <p>時數為基準</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div class="row_type">
              <div class="row_title">假別時數規則</div>
              <div class="row_content">
                <div class="radio_box full">
                  <div class="radio_main break">
                    <div class="mix">
                      <label>
                        <input
                          type="radio"
                          name="finishDay"
                          :value="true"
                          required
                          v-model="finishDay.finishDayRadio"
                        />
                        <b></b>
                        使用期間
                      </label>
                      <div class="text_box w_90">
                        <label class="text_main">
                          <input
                            type="text"
                            required
                            v-model.trim="store.companyLeaveData.finishDay"
                          />
                        </label>
                      </div>
                      <p>天內需申請完畢 (依請假申請起日自動計算迄日)</p>
                    </div>
                    <label>
                      <input
                        type="radio"
                        name="finishDay"
                        :value="false"
                        required
                        v-model="finishDay.finishDayRadio"
                      />
                      <b></b>
                      無限制
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </template>
          <template
            v-if="
              store.companyLeaveData.leaveSalaryMethod === '03' ||
              store.companyLeaveData.leaveSalaryMethod === '04'
            "
          >
            <div class="row_type">
              <div class="row_title">假期時數上限</div>
              <div class="row_content">
                <div class="radio_box full">
                  <div class="radio_main break">
                    <div class="mix">
                      <label>
                        <input
                          type="radio"
                          name="leaveHourLimit"
                          value="05"
                          required
                          v-model="store.companyLeaveData.leaveHourLimit"
                        />
                        <b></b>
                      </label>
                      <div class="text_box w_90">
                        <label class="text_main">
                          <input
                            type="text"
                            required
                            v-model.trim="
                              store.companyLeaveData.giveLeaveHourOfYear
                            "
                          />
                        </label>
                      </div>
                      <p>年，</p>
                      <div class="text_box w_90">
                        <label class="text_main">
                          <input
                            type="text"
                            required
                            v-model="store.companyLeaveData.giveLeaveHour"
                          />
                        </label>
                      </div>
                      <p>小時</p>
                    </div>
                    <label>
                      <input
                        type="radio"
                        name="leaveHourLimit"
                        value="06"
                        required
                        v-model="store.companyLeaveData.leaveHourLimit"
                      />
                      <b></b>
                      無限制
                    </label>
                  </div>
                </div>
              </div>
            </div>
            <div class="row_type">
              <div class="row_title">假別時數合併檢查</div>
              <div class="row_content break">
                <div class="radio_box full">
                  <div class="radio_main break">
                    <label>
                      <input
                        type="radio"
                        name="mergeRadio"
                        value="A"
                        required
                        v-model="merge.mergeRadio"
                      />
                      <b></b>
                      否
                    </label>
                    <div class="mix">
                      <label>
                        <input
                          type="radio"
                          name="mergeRadio"
                          value="B"
                          required
                          v-model="merge.mergeRadio"
                        />
                        <b></b>
                        此假別時數併
                      </label>
                      <div class="select_box">
                        <label class="select_main">
                          <select required v-model="merge.mergeLeaveA">
                            <option value="05">病假</option>
                            <option value="07">事假</option>
                          </select>
                          <Svg name="arrow_b"></Svg>
                        </label>
                      </div>
                      <p>計算檢查，適用:事假與家庭照顧假</p>
                    </div>
                    <div class="mix">
                      <label>
                        <input
                          type="radio"
                          name="mergeRadio"
                          value="C"
                          required
                          v-model="merge.mergeRadio"
                        />
                        <b></b>
                        此假別時數併
                      </label>
                      <div class="select_box">
                        <label class="select_main">
                          <select required v-model="merge.mergeLeaveB">
                            <option value="05">病假</option>
                            <option value="07">事假</option>
                          </select>
                          <Svg name="arrow_b"></Svg>
                        </label>
                      </div>
                      <p>計算檢查，前</p>
                      <div class="text_box w_90">
                        <label class="text_main">
                          <input
                            type="text"
                            required
                            v-model.trim="store.companyLeaveData.mergeLeaveHour"
                          />
                        </label>
                      </div>
                      <p>小時免併入計算，適用:病假與生理假</p>
                    </div>
                  </div>
                </div>
                <div class="radio_box">
                  <div class="radio_main checkType break">
                    <div class="mix">
                      <label>
                        <input
                          type="checkbox"
                          name="mergeCheck"
                          required
                          v-model="merge.mergeCheck"
                        />
                        <b></b>
                        每
                      </label>
                      <div class="select_box">
                        <label class="select_main">
                          <select
                            required
                            v-model="store.companyLeaveData.cycleLimit"
                          >
                            <option value="01">月</option>
                            <option value="02">週</option>
                          </select>
                          <Svg name="arrow_b"></Svg>
                        </label>
                      </div>
                      <p>區間設有申請時數上限為</p>
                      <div class="text_box w_90">
                        <label class="text_main">
                          <input
                            type="text"
                            required
                            v-model.trim="store.companyLeaveData.cycleLimitHour"
                          />
                        </label>
                      </div>
                      <p>小時，適用:生理假</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </template>
          <div class="row_type">
            <div class="row_title">申請時間限制<br />(空白為不設限)</div>
            <div class="row_content break">
              <div class="mix full">
                <p>事先</p>
                <div class="select_box">
                  <label class="select_main">
                    <select
                      required
                      v-model="store.companyLeaveData.applyBefore"
                    >
                      <option :value="true">可申請</option>
                      <option :value="false">不可申請</option>
                    </select>
                    <Svg name="arrow_b"></Svg>
                  </label>
                </div>
                <template v-if="store.companyLeaveData.applyBefore">
                  <p>須於事前</p>
                  <div class="text_box w_90">
                    <label class="text_main">
                      <input
                        type="text"
                        required
                        v-model.trim="store.companyLeaveData.applyBeforeDay"
                      />
                    </label>
                  </div>
                  <p>天前申請</p>
                </template>
              </div>
              <div class="mix">
                <p>當天</p>
                <div class="select_box">
                  <label class="select_main">
                    <select
                      required
                      v-model="store.companyLeaveData.applyCurrent"
                    >
                      <option :value="true">可申請</option>
                      <option :value="false">不可申請</option>
                    </select>
                    <Svg name="arrow_b"></Svg>
                  </label>
                </div>
              </div>
              <div class="mix">
                <p>事後</p>
                <div class="select_box">
                  <label class="select_main">
                    <select
                      required
                      v-model="store.companyLeaveData.applyAfter"
                    >
                      <option :value="true">可申請</option>
                      <option :value="false">不可申請</option>
                    </select>
                    <Svg name="arrow_b"></Svg>
                  </label>
                </div>
                <template v-if="store.companyLeaveData.applyAfter">
                  <p>須於事後</p>
                  <div class="text_box w_90">
                    <label class="text_main">
                      <input
                        type="text"
                        required
                        v-model.trim="store.companyLeaveData.applyAfterDay"
                      />
                    </label>
                  </div>
                  <p>天內申請</p>
                </template>
              </div>
            </div>
          </div>
          <div class="row_type">
            <div class="row_title keep">請假最小單位(設零為不設限)</div>
            <div class="row_content break">
              <div class="mix full">
                <div class="text_box w_90">
                  <label class="text_main">
                    <input
                      type="text"
                      name="leaveHourUnit"
                      v-model.trim="store.companyLeaveData.leaveHourUnit"
                    />
                  </label>
                </div>
                <p>分鐘</p>
              </div>
            </div>
          </div>
          <template
            v-if="
              store.companyLeaveData.leaveSalaryMethod === '03' ||
              store.companyLeaveData.leaveSalaryMethod === '04'
            "
          >
            <div class="row_type">
              <div class="row_title">假別扣款設定</div>
              <div class="row_content">
                <div class="radio_box full">
                  <div class="radio_main break">
                    <div class="mix">
                      <label>
                        <input
                          type="radio"
                          name="dockPer"
                          :value="true"
                          required
                          v-model="dock.dockRadio"
                        />
                        <b></b>
                        時薪比例
                      </label>
                      <div class="text_box w_90">
                        <label class="text_main">
                          <input
                            type="text"
                            required
                            v-model.trim="store.companyLeaveData.dockPerSalary"
                          />
                        </label>
                      </div>
                      <p>% x 請假時數</p>
                    </div>
                    <div class="mix">
                      <label>
                        <input
                          type="radio"
                          name="dockPer"
                          :value="false"
                          required
                          v-model="dock.dockRadio"
                        />
                        <b></b>
                        請假
                      </label>
                      <div class="text_box w_90">
                        <label class="text_main">
                          <input
                            type="text"
                            required
                            v-model.trim="store.companyLeaveData.dockPerHour"
                          />
                        </label>
                      </div>
                      <p>小時，固定扣款金額</p>
                      <div class="text_box w_90">
                        <label class="text_main">
                          <input
                            type="text"
                            required
                            v-model.trim="store.companyLeaveData.dockAmount"
                          />
                        </label>
                      </div>
                      <p>元</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div class="row_type">
              <div class="row_title">出勤紀錄顯示假別剩餘時數占比</div>
              <div class="row_content">
                <div class="radio_box full">
                  <div class="radio_main break">
                    <div class="mix">
                      <label>
                        <input
                          type="radio"
                          name="displayOfRemainingDays"
                          :value="true"
                          required
                          v-model="
                            displayOfRemainingDays.displayOfRemainingDaysRadio
                          "
                        />
                        <b></b>
                        是，剩餘時數占比大於
                      </label>
                      <div class="text_box w_90">
                        <label class="text_main">
                          <input
                            type="text"
                            required
                            v-model.trim="
                              store.companyLeaveData.displayOfRemainingDays
                            "
                          />
                        </label>
                      </div>
                      <p>% (0-100)，於資料列提示</p>
                    </div>
                    <label>
                      <input
                        type="radio"
                        name="displayOfRemainingDays"
                        :value="false"
                        required
                        v-model="
                          displayOfRemainingDays.displayOfRemainingDaysRadio
                        "
                      />
                      <b></b>
                      否
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </template>
          <div class="row_type">
            <div class="row_title d_rwd_none">請假須知</div>
            <div class="row_content">
              <div class="textarea_box full">
                <label>
                  <textarea
                    name="leaveNotice"
                    cols="30"
                    rows="10"
                    v-model.trim="store.companyLeaveData.leaveNotice"
                  ></textarea>
                  <b class="title">請假須知</b>
                </label>
                <p class="remind_text remind_relative">
                  於請假作業申請此假別時顯示
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="btn_box jcc">
      <a href="javascript:;" class="btn gray l_size" @click="router.go(-1)">
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </a>
    </div>
  </div>
</template>

<script>
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";
import UserInformation from "@/components/UserInformation.vue";
import Svg from "@/components/ShowSvg.vue";
import { ref, onMounted, onUnmounted } from "vue";
import { computed } from "@vue/reactivity";
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/dist/main.css";
import { format, routeInfo, resetEvent } from "@/assets/js/common.js";
import { useStoreCompanyLeave } from "@/store/companyLeave";
import { useStoreDropdowns } from "@/store/dropdowns";

export default {
  props: {
    title: String,
  },
  components: {
    UserInformation,
    Svg,
    Datepicker,
  },
  setup() {
    let companyList = ref(null);
    const store = useStoreCompanyLeave();
    const storeDropdowns = useStoreDropdowns();
    const route = useRoute();
    const router = useRouter();

    onBeforeRouteLeave(async(to)=>{
      // 該事件在跳轉時執行
      const whitelist = [
        "LeaveList",
        "LeaveView",
        "LeaveHistory",
        "LeaveEdit",
        "LeaveAdd",
      ];
      // 設置白名單，訪問以下的名稱就可以保留搜尋條件
      if (
        whitelist.indexOf(
          to.name
        ) === -1
      ) {
        // 如果不在白名單，就直接reset
        await resetEvent("leave");
      } else {
        store.companyLeaveData = {
          companyLeaveId: null,
          companyId: null,
          leaveName: "",
          effectDate: "",
          leaveSalaryMethod: "01",
          leaveHourLimit: "01",
          annualInstitution: "",
          finishDay: null,
          giveLeaveHour: null,
          giveLeaveHourOfYear: null,
          leaveApplyUse: "",
          mergeLeave: "",
          mergeLeaveHour: null,
          cycleLimit: "",
          cycleLimitHour: null,
          applyBefore: false,
          applyBeforeDay: null,
          applyCurrent: false,
          applyAfter: false,
          applyAfterDay: null,
          leaveHourUnit: 0,
          dockPerSalary: null,
          dockPerHour: null,
          dockAmount: null,
          displayOfRemainingDays: null,
          leaveNotice: "",
        };
      }
    });

    onMounted(async () => {
      document.querySelector("body").classList.add("loading");
      await storeDropdowns.actionGetDropdownCompanyAsync();
      companyList.value = storeDropdowns.resultDropdownCompany.infos;
      store.getCompanyLeaveHistoryParam.companyLeaveId = parseInt(
        route.params.companyLeaveId
      );
      if (parseInt(route.params.companyLeaveHistoryId) !== 0)
        store.getCompanyLeaveHistoryParam.companyLeaveHistoryId = parseInt(
          route.params.companyLeaveHistoryId
        );
      await store.actionGetCompanyLeaveHistoryAsync();
      for (let i in store.resultCompanyLeaveHistory.info) {
        if (i in store.companyLeaveData)
          store.companyLeaveData[i] = store.resultCompanyLeaveHistory.info[i];
      }
      store.companyLeaveData.companyId = parseInt(route.params.companyId);
      dock.value.dockRadio =
        store.companyLeaveData.dockPerSalary !== null ? true : false;
      finishDay.value.finishDayRadio =
        store.companyLeaveData.finishDay !== null ? true : false;
      merge.value.mergeCheck = store.companyLeaveData.cycleLimit ? true : false;
      displayOfRemainingDays.value.displayOfRemainingDaysRadio =
        store.companyLeaveData.displayOfRemainingDays !== null ? true : false;
      if (store.companyLeaveData.mergeLeaveHour) {
        merge.value.mergeRadio = "C";
        merge.value.mergeLeaveB = store.companyLeaveData.mergeLeave;
      } else if (store.companyLeaveData.mergeLeave) {
        merge.value.mergeRadio = "B";
        merge.value.mergeLeaveA = store.companyLeaveData.mergeLeave;
      } else {
        merge.value.mergeRadio = "A";
      }
      document.querySelector("body").classList.remove("loading");
    });

    const dock = ref({
      dockRadio: true,
    });

    const displayOfRemainingDays = ref({
      displayOfRemainingDaysRadio: true,
    });

    const merge = ref({
      mergeRadio: "A",
      mergeCheck: false,
      mergeLeaveA: "05",
      mergeLeaveB: "05",
    });

    const finishDay = ref({
      finishDayRadio: true,
    });

    // 按鈕權限
    const routeLimit_Option = computed(() =>
      routeInfo.value.find((item) => item.menuName === "OptionList")
    );

    return {
      companyList,
      store,
      displayOfRemainingDays,
      dock,
      merge,
      finishDay,
      router,
      routeLimit_Option,
      format,
    };
  },
};
</script>
