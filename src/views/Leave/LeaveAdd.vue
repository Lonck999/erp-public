<template>
  <div class="content_box">
    <UserInformation />
    <p class="out_title">{{ title }}</p>
    <LightBox :lightBoxSwitch="remindLightBoxSwitch" :small="true">
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/warning.svg" />
        <p>
          {{ store.resultErrorMessage }}
        </p>
      </div>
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
    <Form
      id="leaveForm"
      name="leaveForm"
      @submit="onSubmit"
      @invalid-submit="onInvalidSubmit"
      :validation-schema="schema"
      v-slot="{ errors }"
    >
      <div class="content_main mt_0">
        <div class="label_form">
          <div class="row_type">
            <div class="row_title d_rwd_none">公司名稱</div>
            <div class="row_content">
              <div
                class="select_box full"
                :class="{ type_red: errors.companyId }"
              >
                <label class="select_main">
                  <Field
                    name="companyId"
                    as="select"
                    required
                    v-model="store.companyLeaveData.companyId"
                    :disabled="addHistory"
                  >
                    <option value="" disabled>請選擇</option>
                    <template v-for="(data, id) in companyList" :key="id">
                      <option :value="data.value">{{ data.text }}</option>
                    </template>
                  </Field>
                  <b class="title">公司名稱</b>
                  <Svg name="arrow_b"></Svg>
                </label>
                <span v-show="errors.companyId" class="remind_text">
                  {{ errors.companyId }}
                </span>
              </div>
            </div>
          </div>
          <div class="row_type">
            <div class="row_title d_rwd_none">假期名稱</div>
            <div class="row_content">
              <div
                class="text_box full"
                :class="{ type_red: errors.leaveName }"
              >
                <label class="text_main">
                  <Field
                    name="leaveName"
                    type="text"
                    required
                    v-model.trim="store.companyLeaveData.leaveName"
                  />
                  <b class="title">假期名稱</b>
                </label>
                <span v-show="errors.leaveName" class="remind_text">
                  {{ errors.leaveName }}
                </span>
              </div>
            </div>
          </div>
          <div class="row_type">
            <div class="row_title d_rwd_none">生效日期</div>
            <div class="row_content">
              <div
                class="text_box has_icon date full"
                :class="{
                  type_red: errors.effectDate,
                  focus: store.companyLeaveData.effectDate,
                }"
              >
                <label class="text_main">
                  <Field type="date" name="effectDate" v-slot="{ field }">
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
                      :min-date="new Date()"
                      v-bind="field"
                      v-model="store.companyLeaveData.effectDate"
                    >
                      <template #input-icon>
                        <Svg name="date"></Svg>
                      </template>
                    </Datepicker>
                  </Field>
                  <b class="title">生效日期</b>
                </label>
                <span class="remind_text" v-show="errors.effectDate">
                  {{ errors.effectDate }}
                </span>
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
                      @change="pageChangeEvent"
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
                      @change="pageChangeEvent"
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
                      @change="pageChangeEvent"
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
                      @change="pageChangeEvent"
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
                          @change="mixRadioEvent($event, 'leaveHourLimit')"
                        />
                        <b></b>
                        套用
                      </label>
                      <div class="select_box">
                        <label class="select_main">
                          <select
                            required
                            v-model="leaveHourLimit.annualInstitution"
                            @change="mixRadioEvent($event, 'leaveHourLimit')"
                          >
                            <option value="01">(週年制) 以到職日</option>
                            <option value="02">(歷年制) 以公司年度</option>
                          </select>
                          <Svg name="arrow_b"></Svg>
                        </label>
                      </div>
                      <p>為基準</p>
                      <!-- <router-link
                        :to="{ name: 'Parameter', hash: '#year' }"
                        class="c_main linkuse has_icon"
                      >
                        <Svg name="link"></Svg>
                        年度設定
                      </router-link> -->
                    </div>
                    <div class="mix">
                      <label>
                        <input
                          type="radio"
                          name="leaveHourLimit"
                          value="02"
                          required
                          v-model="store.companyLeaveData.leaveHourLimit"
                          @change="mixRadioEvent($event, 'leaveHourLimit')"
                        />
                        <b></b>
                        固定給假
                      </label>
                      <div class="text_box w_90">
                        <label class="text_main">
                          <input
                            type="text"
                            required
                            v-model.trim="leaveHourLimit.giveLeaveHour"
                            @change="mixRadioEvent($event, 'leaveHourLimit')"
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
                          @change="mixRadioEvent($event, 'leaveHourLimit')"
                        />
                        <b></b>
                        有，
                      </label>
                      <div class="text_box w_90">
                        <label class="text_main">
                          <input
                            type="text"
                            required
                            v-model.trim="leaveHourLimit.giveLeaveHour"
                            @change="mixRadioEvent($event, 'leaveHourLimit')"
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
                        @change="mixRadioEvent($event, 'leaveHourLimit')"
                      />
                      <b></b>
                      設定選項供申請者選擇
                      <!-- <a href="javascript:;" class="c_main linkuse has_icon">
                        <Svg name="link"></Svg>
                        選項管理
                      </a> -->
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
                          @change="mixRadioEvent($event, 'leaveHourLimit')"
                        />
                        <b></b>
                        套用申請
                      </label>
                      <div class="select_box">
                        <label class="select_main">
                          <select
                            required
                            v-model="leaveHourLimit.leaveApplyUse"
                            @change="mixRadioEvent($event, 'leaveHourLimit')"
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
                          @change="mixRadioEvent($event, 'finishDay')"
                        />
                        <b></b>
                        使用期間
                      </label>
                      <div class="text_box w_90">
                        <label class="text_main">
                          <input
                            type="text"
                            required
                            v-model.trim="finishDay.finishDay"
                            @change="mixRadioEvent($event, 'finishDay')"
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
                        @change="mixRadioEvent($event, 'finishDay')"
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
                          @change="mixRadioEvent($event, 'leaveHourLimit')"
                        />
                        <b></b>
                      </label>
                      <div class="text_box w_90">
                        <label class="text_main">
                          <input
                            type="text"
                            required
                            v-model="leaveHourLimit.giveLeaveHourOfYear"
                            @change="mixRadioEvent($event, 'leaveHourLimit')"
                          />
                        </label>
                      </div>
                      <p>年，</p>
                      <div class="text_box w_90">
                        <label class="text_main">
                          <input
                            type="text"
                            required
                            v-model.trim="leaveHourLimit.giveLeaveHour"
                            @change="mixRadioEvent($event, 'leaveHourLimit')"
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
                        @change="mixRadioEvent($event, 'leaveHourLimit')"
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
                        @change="mixRadioEvent($event, 'merge')"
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
                          @change="mixRadioEvent($event, 'merge')"
                        />
                        <b></b>
                        此假別時數併
                      </label>
                      <div class="select_box">
                        <label class="select_main">
                          <select
                            required
                            v-model="merge.mergeLeaveA"
                            @change="mixRadioEvent($event, 'merge')"
                          >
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
                          @change="mixRadioEvent($event, 'merge')"
                        />
                        <b></b>
                        此假別時數併
                      </label>
                      <div class="select_box">
                        <label class="select_main">
                          <select
                            required
                            v-model="merge.mergeLeaveB"
                            @change="mixRadioEvent($event, 'merge')"
                          >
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
                            v-model.trim="merge.mergeLeaveHour"
                            @change="mixRadioEvent($event, 'merge')"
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
                          @change="mixRadioEvent($event, 'merge')"
                        />
                        <b></b>
                        每
                      </label>
                      <div class="select_box">
                        <label class="select_main">
                          <select
                            required
                            v-model="merge.cycleLimit"
                            @change="mixRadioEvent($event, 'merge')"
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
                            v-model.trim="merge.cycleLimitHour"
                            @change="mixRadioEvent($event, 'merge')"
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
                      @change="
                        store.companyLeaveData.applyBeforeDay = store
                          .companyLeaveData.applyBefore
                          ? store.companyLeaveData.applyBeforeDay
                          : null
                      "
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
                        @change="
                          store.companyLeaveData.applyBeforeDay = toFixedInput(
                            store.companyLeaveData.applyBeforeDay,
                            'trim'
                          )
                        "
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
                      @change="
                        store.companyLeaveData.applyAfterDay = store
                          .companyLeaveData.applyAfter
                          ? store.companyLeaveData.applyAfterDay
                          : null
                      "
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
                        @change="
                          store.companyLeaveData.applyAfterDay = toFixedInput(
                            store.companyLeaveData.applyAfterDay,
                            'trim'
                          )
                        "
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
                      @change="
                        store.companyLeaveData.leaveHourUnit = toFixedInput(
                          store.companyLeaveData.leaveHourUnit
                        )
                      "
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
                          @change="mixRadioEvent($event, 'dock')"
                        />
                        <b></b>
                        時薪比例
                      </label>
                      <div class="text_box w_90">
                        <label class="text_main">
                          <input
                            type="text"
                            required
                            v-model.trim="dock.dockPerSalary"
                            @change="mixRadioEvent($event, 'dock')"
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
                          @change="mixRadioEvent($event, 'dock')"
                        />
                        <b></b>
                        請假
                      </label>
                      <div class="text_box w_90">
                        <label class="text_main">
                          <input
                            type="text"
                            required
                            v-model.trim="dock.dockPerHour"
                            @change="mixRadioEvent($event, 'dock')"
                          />
                        </label>
                      </div>
                      <p>小時，固定扣款金額</p>
                      <div class="text_box w_90">
                        <label class="text_main">
                          <input
                            type="text"
                            required
                            v-model.trim="dock.dockAmount"
                            @change="mixRadioEvent($event, 'dock')"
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
                          @change="
                            mixRadioEvent($event, 'displayOfRemainingDays')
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
                              displayOfRemainingDays.displayOfRemainingDays
                            "
                            @change="
                              mixRadioEvent($event, 'displayOfRemainingDays')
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
                        @change="
                          mixRadioEvent($event, 'displayOfRemainingDays')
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
    </Form>
    <div class="btn_box jcc two">
      <button type="submit" class="btn yellow img_w16 l_size" form="leaveForm">
        <img src="@/assets/img/icon/save.svg" />
        存檔
      </button>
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
import { Form, Field } from "vee-validate";
import * as Yup from "yup";
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/dist/main.css";
import { format, routeInfo, resetEvent } from "@/assets/js/common.js";
import { useStoreCompanyLeave } from "@/store/companyLeave";
import { useStoreDropdowns } from "@/store/dropdowns";
import LightBox from "@/components/LightBox.vue";

export default {
  props: {
    title: String,
  },
  components: {
    UserInformation,
    Svg,
    Form,
    Field,
    Datepicker,
    LightBox,
  },
  setup() {
    let companyList = ref(null);
    const store = useStoreCompanyLeave();
    const storeDropdowns = useStoreDropdowns();
    const router = useRouter();
    const route = useRoute();
    const addHistory = ref(false);
    const remindLightBoxSwitch = ref(false);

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
      pageChangeEvent();
      store.companyLeaveData.companyId = parseInt(route.params.companyId);
      if (parseInt(route.params.companyLeaveId) !== 0) {
        if (parseInt(route.params.companyLeaveHistoryId) !== 0)
          store.getCompanyLeaveHistoryParam.companyLeaveHistoryId = parseInt(
            route.params.companyLeaveHistoryId
          );
        store.companyLeaveData.companyLeaveId = parseInt(
          route.params.companyLeaveId
        );
        addHistory.value = true;
        store.getCompanyLeaveHistoryParam.companyLeaveId = parseInt(
          route.params.companyLeaveId
        );

        if (parseInt(route.params.companyLeaveHistoryId) !== 0) {
          await resetData();
          store.companyLeaveData.effectDate = "";
        } else {
          await store.actionGetCompanyLeaveHistoryAsync();
          store.companyLeaveData.leaveName =
            store.resultCompanyLeaveHistory.info.leaveName;
        }
      }
      document.querySelector("body").classList.remove("loading");
    });

    const leaveHourLimit = ref({
      giveLeaveHour: 0,
      giveLeaveHourOfYear: 0,
      leaveApplyUse: "05",
      annualInstitution: "01",
    });

    const dock = ref({
      dockRadio: true,
      dockPerSalary: 0,
      dockPerHour: 0,
      dockAmount: 0,
    });

    const displayOfRemainingDays = ref({
      displayOfRemainingDaysRadio: true,
      displayOfRemainingDays: 100,
    });

    const merge = ref({
      mergeRadio: "A",
      mergeCheck: false,
      mergeLeaveA: "05",
      mergeLeaveB: "05",
      mergeLeaveHour: 0,
      cycleLimit: "01",
      cycleLimitHour: 0,
    });

    const finishDay = ref({
      finishDayRadio: true,
      finishDay: 0,
    });

    const onSubmit = async (values) => {
      document.querySelector("body").classList.add("loading");
      store.companyLeaveData.effectDate = format(
        new Date(store.companyLeaveData.effectDate)
      );

      await store.actionPostCompanyLeaveAsync();
      document.querySelector("body").classList.remove("loading");
      if (store.resultErrorMessage !== "") {
        remindLightBoxSwitch.value = true;
      } else {
        router.go(-1);
      }
    };

    const schema = computed(() => {
      return Yup.object().shape({
        companyId: Yup.mixed().test("", "此為必填欄位", (value) => value),
        leaveName: Yup.string().required("此為必填欄位"),
        effectDate: Yup.mixed().required("此為必填欄位"),
      });
    });

    const onInvalidSubmit = ({ values, errors, results }) => {};

    const mixRadioEvent = (event, target) => {
      switch (target) {
        case "leaveHourLimit":
          leaveHourLimit.value.giveLeaveHour = toFixedInput(
            leaveHourLimit.value.giveLeaveHour
          );
          leaveHourLimit.value.giveLeaveHourOfYear = toFixedInput(
            leaveHourLimit.value.giveLeaveHourOfYear
          );
          store.companyLeaveData.annualInstitution =
            store.companyLeaveData.leaveHourLimit === "01"
              ? leaveHourLimit.value.annualInstitution
              : null;
          store.companyLeaveData.giveLeaveHour =
            store.companyLeaveData.leaveHourLimit === "02" ||
            store.companyLeaveData.leaveHourLimit === "05"
              ? leaveHourLimit.value.giveLeaveHour
              : null;
          store.companyLeaveData.leaveApplyUse =
            store.companyLeaveData.leaveHourLimit === "04"
              ? leaveHourLimit.value.leaveApplyUse
              : null;
          store.companyLeaveData.giveLeaveHourOfYear =
            store.companyLeaveData.leaveHourLimit === "05"
              ? leaveHourLimit.value.giveLeaveHourOfYear
              : null;
          break;
        case "displayOfRemainingDays":
          displayOfRemainingDays.value.displayOfRemainingDays = toFixedInput(
            displayOfRemainingDays.value.displayOfRemainingDays,
            "percent"
          );
          store.companyLeaveData.displayOfRemainingDays = displayOfRemainingDays
            .value.displayOfRemainingDaysRadio
            ? displayOfRemainingDays.value.displayOfRemainingDays
            : null;
          break;
        case "dock":
          for (let i in dock.value) {
            if (i !== "dockRadio") {
              dock.value[i] = toFixedInput(dock.value[i]);
              store.companyLeaveData[i] = dock.value.dockRadio
                ? null
                : dock.value[i];
            }
            if (i === "dockPerSalary")
              store.companyLeaveData[i] = dock.value.dockRadio
                ? dock.value[i]
                : null;
          }
          break;
        case "finishDay":
          finishDay.value.finishDay = toFixedInput(finishDay.value.finishDay);
          store.companyLeaveData.finishDay = finishDay.value.finishDayRadio
            ? finishDay.value.finishDay
            : null;
          break;
        case "merge":
          merge.value.mergeLeaveHour = toFixedInput(merge.value.mergeLeaveHour);
          merge.value.cycleLimitHour = toFixedInput(merge.value.cycleLimitHour);
          if (merge.value.mergeRadio === "A") {
            store.companyLeaveData.mergeLeaveHour = null;
            store.companyLeaveData.mergeLeave = "";
          } else if (merge.value.mergeRadio === "B") {
            store.companyLeaveData.mergeLeaveHour = null;
            store.companyLeaveData.mergeLeave = merge.value.mergeLeaveA;
          } else {
            store.companyLeaveData.mergeLeave = merge.value.mergeLeaveB;
            store.companyLeaveData.mergeLeaveHour = merge.value.mergeLeaveHour;
          }

          if (merge.value.mergeCheck) {
            store.companyLeaveData.cycleLimit = merge.value.cycleLimit;
            store.companyLeaveData.cycleLimitHour = merge.value.cycleLimitHour;
          } else {
            store.companyLeaveData.cycleLimit = "";
            store.companyLeaveData.cycleLimitHour = null;
          }
          break;
        default:
          break;
      }
    };

    const toFixedInput = (target, situation) => {
      switch (situation) {
        case "str":
          target = parseInt(target).toString() || "0";
          break;
        case "trim":
          if (target === "") return (target = null);
          else target = parseInt(target) || 0;
          break;
        case "percent":
          target = parseInt(target) || 0;
          if (target > 100) target = 100;
          break;
        default:
          target = parseInt(target) || 0;
          break;
      }

      if (target === "NaN") target = situation === "str" ? "0" : 0;
      if (target < 0) target = 0;
      return target;
    };

    const pageChangeEvent = async () => {
      if (store.companyLeaveData.leaveSalaryMethod === "01") {
        resetFormEvent.leaveHourLimit("01");
        resetFormEvent.finishDay();
        resetFormEvent.merge();
        resetFormEvent.dock();
        resetFormEvent.displayOfRemainingDays();
      } else if (store.companyLeaveData.leaveSalaryMethod === "02") {
        resetFormEvent.leaveHourLimit("02");
        resetFormEvent.merge();
        resetFormEvent.dock();
        resetFormEvent.displayOfRemainingDays();
      } else {
        resetFormEvent.leaveHourLimit("05");
        resetFormEvent.finishDay();
        displayOfRemainingDays.value.displayOfRemainingDays = 100;
        store.companyLeaveData.displayOfRemainingDays = 100;
      }
    };

    const resetFormEvent = {
      leaveHourLimit: (radio) => {
        store.companyLeaveData.leaveHourLimit = radio;
        leaveHourLimit.value.giveLeaveHour = 0;
        leaveHourLimit.value.giveLeaveHourOfYear = 0;
        leaveHourLimit.value.leaveApplyUse = "05";
        leaveHourLimit.value.annualInstitution = "01";
        mixRadioEvent(null, "leaveHourLimit");
      },
      finishDay: () => {
        finishDay.value.finishDayRadio = true;
        store.companyLeaveData.finishDay = null;
      },
      merge: () => {
        merge.value.mergeRadio = "A";
        merge.value.mergeCheck = false;
        merge.value.mergeLeaveA = "05";
        merge.value.mergeLeaveB = "05";
        merge.value.mergeLeaveHour = 0;
        merge.value.cycleLimit = "01";
        merge.value.cycleLimitHour = 0;
        mixRadioEvent(null, "merge");
      },
      dock: () => {
        dock.value.dockRadio = true;
        dock.value.dockPerSalary = 0;
        dock.value.dockPerHour = 0;
        dock.value.dockAmount = 0;
        mixRadioEvent(null, "dock");
      },
      displayOfRemainingDays: () => {
        displayOfRemainingDays.value.displayOfRemainingDaysRadio = true;
        displayOfRemainingDays.value.displayOfRemainingDays = null;
        store.companyLeaveData.displayOfRemainingDays = null;
      },
    };

    const resetData = async () => {
      document.querySelector("body").classList.add("loading");
      await store.actionGetCompanyLeaveHistoryAsync();
      for (let i in store.resultCompanyLeaveHistory.info) {
        if (i in store.companyLeaveData)
          store.companyLeaveData[i] = store.resultCompanyLeaveHistory.info[i];
      }

      store.companyLeaveData.companyId = route.params.companyId;

      leaveHourLimit.value.giveLeaveHour = store.companyLeaveData.giveLeaveHour;
      leaveHourLimit.value.giveLeaveHourOfYear =
        store.companyLeaveData.giveLeaveHourOfYear;
      leaveHourLimit.value.leaveApplyUse =
        store.companyLeaveData.leaveApplyUse || "05";
      leaveHourLimit.value.annualInstitution =
        store.companyLeaveData.annualInstitution || "01";

      for (let i in dock.value) {
        if (i === "dockRadio")
          dock.value.dockRadio = store.companyLeaveData.dockAmount === null;
        else dock.value[i] = store.companyLeaveData[i];
      }

      displayOfRemainingDays.value.displayOfRemainingDaysRadio = store
        .companyLeaveData.displayOfRemainingDays
        ? true
        : false;
      displayOfRemainingDays.value.displayOfRemainingDays =
        store.companyLeaveData.displayOfRemainingDays;

      if (store.companyLeaveData.mergeLeaveHour) {
        merge.value.mergeRadio = "C";
        merge.value.mergeLeaveB = store.companyLeaveData.mergeLeave;
        merge.value.mergeLeaveHour = store.companyLeaveData.mergeLeaveHour;
      } else if (store.companyLeaveData.mergeLeave) {
        merge.value.mergeRadio = "B";
        merge.value.mergeLeaveA = store.companyLeaveData.mergeLeave;
      } else {
        merge.value.mergeRadio = "A";
      }

      merge.value.mergeCheck = store.companyLeaveData.cycleLimit ? true : false;
      merge.value.cycleLimit = store.companyLeaveData.cycleLimit || "01";
      merge.value.cycleLimitHour = store.companyLeaveData.cycleLimitHour;

      finishDay.value.finishDayRadio = store.companyLeaveData.finishDay
        ? true
        : false;
      finishDay.value.finishDay = store.companyLeaveData.finishDay;
      document.querySelector("body").classList.remove("loading");
    };

    // 按鈕權限
    const routeLimit_Option = computed(() =>
      routeInfo.value.find((item) => item.menuName === "OptionList")
    );

    return {
      schema,
      companyList,
      store,
      leaveHourLimit,
      displayOfRemainingDays,
      dock,
      merge,
      finishDay,
      router,
      addHistory,
      remindLightBoxSwitch,
      routeLimit_Option,
      onSubmit,
      onInvalidSubmit,
      format,
      mixRadioEvent,
      toFixedInput,
      pageChangeEvent,
    };
  },
};
</script>
