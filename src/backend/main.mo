import Map "mo:core/Map";
import Text "mo:core/Text";
import Int "mo:core/Int";
import Time "mo:core/Time";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Blob "mo:core/Blob";
import OutCall "http-outcalls/outcall";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";



actor {
  // TYPES

  type WhatsAppSettings = {
    userId : Text;
    password : Text;
    wabaNumber : Text;
    serverUrl : Text;
  };

  type ShopifyConfig = {
    storeUrl : Text;
    webhookSecret : Text;
  };

  type Settings = {
    whatsapp : WhatsAppSettings;
    shopify : ShopifyConfig;
  };

  type MessageCategory = {
    #orderConfirmed;
    #orderShipped;
    #orderDelivered;
    #abandonedCart;
  };

  type MessageTemplate = {
    name : Text;
    category : MessageCategory;
    body : Text;
    isActive : Bool;
    usageCount : Nat;
    createdAt : Int;
  };

  // ── v1 types kept for one-time migration of old stable Maps ──────────────
  type ShopifyEvent_v1 = {
    #orderCreated;
    #orderFulfilled;
    #orderCancelled;
    #checkoutAbandoned;
  };

  type TriggerRule_v1 = {
    shopifyEvent : ShopifyEvent_v1;
    templateName : Text;
    isEnabled : Bool;
    createdAt : Int;
  };

  type MessageLog_v1 = {
    recipientPhone : Text;
    recipientName : Text;
    orderId : Text;
    shopifyEvent : ?ShopifyEvent_v1;
    templateName : Text;
    status : MessageStatus;
    sentAt : Int;
    errorMessage : ?Text;
  };
  // ─────────────────────────────────────────────────────────────────────────

  // ── v2 types kept so the old stable Maps (triggerRulesMap / messageLogMap)
  //    stay type-compatible after we add new variants in v3. ─────────────────
  type ShopifyEvent_v2 = {
    #orderCreated;
    #orderFulfilled;
    #orderCancelled;
    #checkoutAbandoned;
    #orderPaid;
  };

  type TriggerRule_v2 = {
    shopifyEvent : ShopifyEvent_v2;
    templateName : Text;
    isEnabled : Bool;
    createdAt : Int;
  };

  type MessageLog_v2 = {
    recipientPhone : Text;
    recipientName : Text;
    orderId : Text;
    shopifyEvent : ?ShopifyEvent_v2;
    templateName : Text;
    status : MessageStatus;
    sentAt : Int;
    errorMessage : ?Text;
  };
  // ─────────────────────────────────────────────────────────────────────────

  // Current ShopifyEvent (v3 – adds payment status events)
  type ShopifyEvent = {
    #orderCreated;
    #orderFulfilled;
    #orderCancelled;
    #checkoutAbandoned;
    #orderPaid;
    #paymentPending;
    #paymentFailed;
    #refundIssued;
  };

  type TriggerRule = {
    shopifyEvent : ShopifyEvent;
    templateName : Text;
    isEnabled : Bool;
    createdAt : Int;
  };

  type MessageStatus = {
    #sent;
    #delivered;
    #read;
    #failed;
  };

  type MessageLog = {
    recipientPhone : Text;
    recipientName : Text;
    orderId : Text;
    shopifyEvent : ?ShopifyEvent;
    templateName : Text;
    status : MessageStatus;
    sentAt : Int;
    errorMessage : ?Text;
  };

  module MessageLog {
    public func compareBySentTime(msg1 : MessageLog, msg2 : MessageLog) : Order.Order {
      Int.compare(msg2.sentAt, msg1.sentAt);
    };
  };

  type AnalyticsSummary = {
    totalMessages : Nat;
    deliveryRate : Float;
    failedCount : Nat;
    readRate : Float;
  };

  public type UserProfile = {
    name : Text;
  };

  // HTTP Types for Shopify webhook
  type HttpRequest = {
    method : Text;
    url : Text;
    headers : [(Text, Text)];
    body : Blob;
  };

  type HttpResponse = {
    status_code : Nat16;
    headers : [(Text, Text)];
    body : Blob;
    upgrade : ?Bool;
  };

  // ── STABLE STATE ──────────────────────────────────────────────────────────

  // v1 legacy Maps (never written to after v1→v2 migration)
  let triggerRules = Map.empty<Text, TriggerRule_v1>();
  let messageLog   = Map.empty<Nat,  MessageLog_v1>();

  // v2 working Maps (never written to after v2→v3 migration).
  // Types are pinned at _v2 so their stable signatures stay compatible.
  var triggerRulesMap = Map.empty<Text, TriggerRule_v2>();
  var messageLogMap   = Map.empty<Nat,  MessageLog_v2>();

  // New canonical stable storage (arrays tolerate future variant additions).
  stable var stableTriggerRules : [(Text, TriggerRule)] = [];
  stable var stableMessageLogs  : [(Nat,  MessageLog)]  = [];
  stable var stableMessageId    : Nat                   = 0;
  stable var mapMigrationDone   : Bool                  = false;
  stable var v2MigrationDone    : Bool                  = false;

  // Remaining stable variables
  let templates    = Map.empty<Text, MessageTemplate>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  var settings         : ?Settings = null;
  var currentMessageId : Nat       = 0;

  // ── v3 RUNTIME MAPS – rebuilt in postupgrade ─────────────────────────────
  var triggerRulesMapV3 = Map.empty<Text, TriggerRule>();
  var messageLogMapV3   = Map.empty<Nat,  MessageLog>();

  // ── MIGRATION HELPERS ─────────────────────────────────────────────────────

  func convertEvent_v1(e : ShopifyEvent_v1) : ShopifyEvent {
    switch e {
      case (#orderCreated)      { #orderCreated      };
      case (#orderFulfilled)    { #orderFulfilled    };
      case (#orderCancelled)    { #orderCancelled    };
      case (#checkoutAbandoned) { #checkoutAbandoned };
    };
  };

  func convertEvent_v2(e : ShopifyEvent_v2) : ShopifyEvent {
    switch e {
      case (#orderCreated)      { #orderCreated      };
      case (#orderFulfilled)    { #orderFulfilled    };
      case (#orderCancelled)    { #orderCancelled    };
      case (#checkoutAbandoned) { #checkoutAbandoned };
      case (#orderPaid)         { #orderPaid         };
    };
  };

  system func postupgrade() {
    // ── one-time v1 Map migration ──────────────────────────────────────────
    if (not mapMigrationDone) {
      for ((k, v) in triggerRules.entries()) {
        let rule : TriggerRule = {
          shopifyEvent = convertEvent_v1(v.shopifyEvent);
          templateName = v.templateName;
          isEnabled    = v.isEnabled;
          createdAt    = v.createdAt;
        };
        triggerRulesMapV3.add(k, rule);
      };
      stableTriggerRules := triggerRulesMapV3.entries().toArray();

      for ((k, v) in messageLog.entries()) {
        let log : MessageLog = {
          recipientPhone = v.recipientPhone;
          recipientName  = v.recipientName;
          orderId        = v.orderId;
          shopifyEvent   = switch (v.shopifyEvent) {
            case null  { null };
            case (?e)  { ?convertEvent_v1(e) };
          };
          templateName = v.templateName;
          status       = v.status;
          sentAt       = v.sentAt;
          errorMessage = v.errorMessage;
        };
        messageLogMapV3.add(k, log);
      };
      stableMessageLogs := messageLogMapV3.entries().toArray();
      stableMessageId   := currentMessageId;
      mapMigrationDone  := true;
    };

    // ── one-time v2 Map migration ──────────────────────────────────────────
    if (not v2MigrationDone) {
      for ((k, v) in triggerRulesMap.entries()) {
        let rule : TriggerRule = {
          shopifyEvent = convertEvent_v2(v.shopifyEvent);
          templateName = v.templateName;
          isEnabled    = v.isEnabled;
          createdAt    = v.createdAt;
        };
        triggerRulesMapV3.add(k, rule);
      };
      stableTriggerRules := triggerRulesMapV3.entries().toArray();

      for ((k, v) in messageLogMap.entries()) {
        let log : MessageLog = {
          recipientPhone = v.recipientPhone;
          recipientName  = v.recipientName;
          orderId        = v.orderId;
          shopifyEvent   = switch (v.shopifyEvent) {
            case null  { null };
            case (?e)  { ?convertEvent_v2(e) };
          };
          templateName = v.templateName;
          status       = v.status;
          sentAt       = v.sentAt;
          errorMessage = v.errorMessage;
        };
        messageLogMapV3.add(k, log);
      };
      stableMessageLogs := messageLogMapV3.entries().toArray();
      stableMessageId   := currentMessageId;
      v2MigrationDone   := true;
    };

    // ── rebuild v3 runtime maps from stable arrays (every upgrade) ─────────
    triggerRulesMapV3 := Map.empty();
    messageLogMapV3   := Map.empty();
    currentMessageId  := stableMessageId;

    for ((k, v) in stableTriggerRules.vals()) {
      triggerRulesMapV3.add(k, v);
    };
    for ((k, v) in stableMessageLogs.vals()) {
      messageLogMapV3.add(k, v);
      if (k >= currentMessageId) { currentMessageId := k + 1 };
    };
  };

  system func preupgrade() {
    stableTriggerRules := triggerRulesMapV3.entries().toArray();
    stableMessageLogs  := messageLogMapV3.entries().toArray();
    stableMessageId    := currentMessageId;
  };

  // ── HELPERS ───────────────────────────────────────────────────────────────

  func getNextMessageId() : Nat {
    let id = currentMessageId;
    currentMessageId += 1;
    id;
  };

  func extractJsonStringField(json : Text, key : Text) : ?Text {
    let searchKey = "\"" # key # "\":\"";
    let parts = json.split(#text searchKey);
    ignore parts.next();
    switch (parts.next()) {
      case null    { null };
      case (?after) {
        switch (after.split(#text "\"").next()) {
          case null   { null };
          case (?val) { ?val };
        };
      };
    };
  };

  func topicToEvent(topic : Text) : ?ShopifyEvent {
    if (topic.contains(#text "orders/create")) {
      ?(#orderCreated);
    } else if (topic.contains(#text "orders/fulfilled") or topic.contains(#text "fulfillments/create")) {
      ?(#orderFulfilled);
    } else if (topic.contains(#text "orders/paid")) {
      ?(#orderPaid);
    } else if (topic.contains(#text "orders/cancel")) {
      ?(#orderCancelled);
    } else if (topic.contains(#text "checkouts") or topic.contains(#text "carts")) {
      ?(#checkoutAbandoned);
    } else if (topic.contains(#text "orders/pending") or topic.contains(#text "payment_schedules/due")) {
      ?(#paymentPending);
    } else if (topic.contains(#text "orders/failed") or topic.contains(#text "payment_schedules/overdue")) {
      ?(#paymentFailed);
    } else if (topic.contains(#text "refunds/create")) {
      ?(#refundIssued);
    } else {
      null;
    };
  };

  func findRule(event : ShopifyEvent) : ?TriggerRule {
    for (rule in triggerRulesMapV3.values()) {
      if (rule.isEnabled and rule.shopifyEvent == event) {
        return ?rule;
      };
    };
    null;
  };

  func buildWaPayload(s : WhatsAppSettings, mobile : Text, templateName : Text) : Text {
    "userid=" # s.userId #
    "&password=" # s.password #
    "&wabaNumber=" # s.wabaNumber #
    "&mobile=" # mobile #
    "&msgType=template" #
    "&templateName=" # templateName #
    "&sendMethod=quick" #
    "&output=json";
  };

  // ── USER PROFILE MANAGEMENT ───────────────────────────────────────────────

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // ── SETTINGS ──────────────────────────────────────────────────────────────

  public shared ({ caller }) func updateSettings(newSettings : Settings) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Must be logged in to update settings");
    };
    settings := ?newSettings;
  };

  public query ({ caller }) func getSettings() : async ?Settings {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Must be logged in to view settings");
    };
    settings;
  };

  // ── TEMPLATES ─────────────────────────────────────────────────────────────

  public shared ({ caller }) func upsertTemplate(template : MessageTemplate) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Must be logged in to manage templates");
    };
    let updatedTemplate : MessageTemplate = {
      template with
      isActive   = true;
      usageCount = 0;
      createdAt  = Time.now();
    };
    templates.add(template.name, updatedTemplate);
  };

  public shared ({ caller }) func deleteTemplate(templateName : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Must be logged in to manage templates");
    };
    templates.remove(templateName);
  };

  public query ({ caller }) func getTemplate(name : Text) : async ?MessageTemplate {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view templates");
    };
    templates.get(name);
  };

  public query ({ caller }) func getAllTemplates() : async [MessageTemplate] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view templates");
    };
    templates.values().toArray();
  };

  // ── TRIGGER RULES ─────────────────────────────────────────────────────────

  public shared ({ caller }) func upsertTriggerRule(rule : TriggerRule) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Must be logged in to manage trigger rules");
    };
    let updatedRule : TriggerRule = {
      rule with
      isEnabled = true;
      createdAt = Time.now();
    };
    triggerRulesMapV3.add(rule.templateName, updatedRule);
  };

  public shared ({ caller }) func deleteTriggerRule(templateName : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Must be logged in to manage trigger rules");
    };
    triggerRulesMapV3.remove(templateName);
  };

  public query ({ caller }) func getAllTriggerRules() : async [TriggerRule] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view trigger rules");
    };
    triggerRulesMapV3.values().toArray();
  };

  // ── MESSAGE LOG ───────────────────────────────────────────────────────────

  public shared ({ caller }) func logMessage(logEntry : MessageLog) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can log messages");
    };
    let id = getNextMessageId();
    messageLogMapV3.add(id, logEntry);
  };

  public query ({ caller }) func getMessageLog() : async [MessageLog] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view message logs");
    };
    messageLogMapV3.values().toArray().sort(MessageLog.compareBySentTime);
  };

  // ── ANALYTICS ─────────────────────────────────────────────────────────────

  public query ({ caller }) func getAnalytics() : async AnalyticsSummary {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view analytics");
    };

    let total = messageLogMapV3.values().size();

    if (total == 0) {
      return {
        totalMessages = 0;
        deliveryRate  = 0.0;
        failedCount   = 0;
        readRate      = 0.0;
      };
    };

    let delivered = messageLogMapV3.values().filter(func(m) { m.status == #delivered }).size();
    let failed    = messageLogMapV3.values().filter(func(m) { m.status == #failed    }).size();
    let read      = messageLogMapV3.values().filter(func(m) { m.status == #read      }).size();

    {
      totalMessages = total;
      deliveryRate  = delivered.toFloat() / total.toFloat();
      failedCount   = failed;
      readRate      = read.toFloat() / total.toFloat();
    };
  };

  // ── DYNAMIC WHATSAPP CALL ─────────────────────────────────────────────────

  public query ({ caller = _ }) func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  public shared ({ caller }) func sendWhatsAppMessageDynamic(dynamicPayload : Text, url : Text) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can send WhatsApp messages");
    };
    let headers : [OutCall.Header] = [{ name = "Content-Type"; value = "application/x-www-form-urlencoded" }];
    await OutCall.httpPostRequest(url, headers, dynamicPayload, transform);
  };

  // ── SHOPIFY WEBHOOK ───────────────────────────────────────────────────────

  public shared ({ caller = _ }) func handleShopifyWebhook(_payload : Text) : async () {};

  public query func http_request(req : HttpRequest) : async HttpResponse {
    if (req.method == "POST") {
      return {
        status_code = 200;
        headers     = [];
        body        = "ok".encodeUtf8();
        upgrade     = ?true;
      };
    };
    {
      status_code = 200;
      headers     = [("Content-Type", "text/plain")];
      body        = "ShopiConnect webhook endpoint is live.".encodeUtf8();
      upgrade     = null;
    };
  };

  public func http_request_update(req : HttpRequest) : async HttpResponse {
    let WABA_URL = "https://theultimate.io/WAApi/send";
    let ok : HttpResponse = {
      status_code = 200;
      headers     = [("Content-Type", "text/plain")];
      body        = "ok".encodeUtf8();
      upgrade     = null;
    };

    if (not req.url.contains(#text "/shopify-webhook")) {
      return ok;
    };

    var topic = "";
    for ((k, v) in req.headers.vals()) {
      if (k == "x-shopify-topic" or k == "X-Shopify-Topic") {
        topic := v;
      };
    };

    let event = switch (topicToEvent(topic)) {
      case null  { return ok };
      case (?e)  { e };
    };

    let rule = switch (findRule(event)) {
      case null  { return ok };
      case (?r)  { r };
    };

    let s = switch (settings) {
      case null   { return ok };
      case (?sv)  { sv };
    };

    let bodyText = switch (req.body.decodeUtf8()) {
      case null  { return ok };
      case (?t)  { t };
    };

    let phone = switch (extractJsonStringField(bodyText, "phone")) {
      case null  { return ok };
      case (?p)  { p };
    };

    let firstName = switch (extractJsonStringField(bodyText, "first_name")) {
      case null  { "" };
      case (?n)  { n };
    };
    let lastName = switch (extractJsonStringField(bodyText, "last_name")) {
      case null  { "" };
      case (?n)  { n };
    };
    let recipientName = if (firstName == "" and lastName == "") {
      "Customer";
    } else {
      firstName # " " # lastName;
    };

    let orderId = switch (extractJsonStringField(bodyText, "name")) {
      case null  { "unknown" };
      case (?n)  { n };
    };

    let waPayload = buildWaPayload(s.whatsapp, phone, rule.templateName);
    let waHeaders : [OutCall.Header] = [{ name = "Content-Type"; value = "application/x-www-form-urlencoded" }];

    let (msgStatus, errMsg) = try {
      ignore (await OutCall.httpPostRequest(WABA_URL, waHeaders, waPayload, transform));
      (#sent, null : ?Text);
    } catch (_e) {
      (#failed, ?("HTTP outcall failed") : ?Text);
    };

    let logEntry : MessageLog = {
      recipientPhone = phone;
      recipientName  = recipientName;
      orderId        = orderId;
      shopifyEvent   = ?event;
      templateName   = rule.templateName;
      status         = msgStatus;
      sentAt         = Time.now();
      errorMessage   = errMsg;
    };
    messageLogMapV3.add(getNextMessageId(), logEntry);

    ok;
  };
};
