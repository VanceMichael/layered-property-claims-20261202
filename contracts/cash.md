# 收付款
银行 `disbursement.csv` 对原付款请求给 transferRef、layer、proof、payee、status、amountMinor 及 currency。ACCEPTED 可起付但不证明收款，SETTLED 证明实付，VOIDED 解除该记录未交收入。不能跨层以净额不变抵消。付款仅允许经预支确认的 repairer、owner 或受托代理。维修方代收的返款退回到原赔付权益，不产生另一项损失。
追偿收益由实际比较事故损失、确认的原免赔与已付赔款。先归还因同一标的承担的免赔，再按实际支出比例退回各层承保方，余额归查实的属主，尾差给实际付款最大的一方。未收款只有追偿候选价值。存在查勘修订时，回收来源和原支付先后都保留，后续结案更新可收与偿回范围。
