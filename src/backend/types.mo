import Time "mo:core/Time";

module {
  public type Packet = {
    id : Nat;
    srcIp : Text;
    dstIp : Text;
    protocol : Text;
    srcPort : Nat;
    dstPort : Nat;
    payload : Text;
    timestamp : Int;
  };

  public type Anomaly = {
    ip : Text;
    count : Nat;
    windowStart : Int;
    message : Text;
  };

  public type Stats = {
    totalPackets : Nat;
    tcpCount : Nat;
    udpCount : Nat;
    icmpCount : Nat;
    packetsPerSec : Float;
    topTalkers : [(Text, Nat)];
  };
};
