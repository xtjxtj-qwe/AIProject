import React from "react";
import { C } from "../theme";
import { ConditionShot } from "./ConditionShot";

export const P14BowedCondition: React.FC = () => (
  <ConditionShot
    bowed
    code="CONDITION B"
    condition="条件B：按照片弯曲"
    title="条件 B：按照片弯曲，上端转向桥外侧"
    prediction="预测：向桥外侧偏移"
    accent={C.blue}
  />
);
