import Types "types";
import SnifferApi "mixins/sniffer-api";
import List "mo:core/List";

actor {
  let packets = List.empty<Types.Packet>();
  var _nextIdVal : Nat = 0;
  var _rngSeedVal : Nat = 0;
  var _sessionStartVal : Int = 0;

  let nextId = { var val = _nextIdVal };
  let rngSeed = { var val = _rngSeedVal };
  let sessionStart = { var val = _sessionStartVal };

  include SnifferApi(packets, nextId, rngSeed, sessionStart);
};

