import React from "react";
import { C } from "../theme";
import { ConditionShot } from "./ConditionShot";

export const P13FlatCondition: React.FC = () => (
  <ConditionShot
    bowed={false}
    code="CONDITION A"
    condition="条件A：板面平直"
    title="条件 A：板面平直，上端向桥内侧"
    prediction="预测：向桥内侧偏移"
    accent={C.amber}
  />
);
