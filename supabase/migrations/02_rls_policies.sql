-- Complemento de políticas RLS para todas as tabelas do schema inicial (01_schema.sql)

-- order_stages: leitura pública para exibição do fluxo/etapas
DROP POLICY IF EXISTS "Anyone can view order stages" ON order_stages;
CREATE POLICY "Anyone can view order stages" ON order_stages
  FOR SELECT USING (true);

-- pricing_rules: leitura pública apenas de regras ativas
DROP POLICY IF EXISTS "Anyone can view active pricing rules" ON pricing_rules;
CREATE POLICY "Anyone can view active pricing rules" ON pricing_rules
  FOR SELECT USING (is_active = true);

-- affiliates: cada afiliado gerencia e visualiza apenas o próprio registro
DROP POLICY IF EXISTS "Users can view their own affiliate profile" ON affiliates;
CREATE POLICY "Users can view their own affiliate profile" ON affiliates
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own affiliate profile" ON affiliates;
CREATE POLICY "Users can update their own affiliate profile" ON affiliates
  FOR UPDATE USING (auth.uid() = user_id);

-- affiliate_referrals: afiliado visualiza apenas suas próprias indicações
DROP POLICY IF EXISTS "Affiliates can view their own referrals" ON affiliate_referrals;
CREATE POLICY "Affiliates can view their own referrals" ON affiliate_referrals
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM affiliates a
      WHERE a.id = affiliate_referrals.affiliate_id
        AND a.user_id = auth.uid()
    )
  );

-- coupons: leitura pública apenas de cupons ativos e dentro da validade
DROP POLICY IF EXISTS "Anyone can view active coupons" ON coupons;
CREATE POLICY "Anyone can view active coupons" ON coupons
  FOR SELECT USING (
    is_active = true
    AND start_date <= timezone('utc'::text, now())
    AND (end_date IS NULL OR end_date >= timezone('utc'::text, now()))
  );

-- referral_coupons: usuário visualiza e cria apenas seus próprios cupons de indicação
DROP POLICY IF EXISTS "Users can view their own referral coupons" ON referral_coupons;
CREATE POLICY "Users can view their own referral coupons" ON referral_coupons
  FOR SELECT USING (auth.uid() = referrer_id);

DROP POLICY IF EXISTS "Users can create their own referral coupons" ON referral_coupons;
CREATE POLICY "Users can create their own referral coupons" ON referral_coupons
  FOR INSERT WITH CHECK (auth.uid() = referrer_id);

-- referral_rewards: usuário visualiza apenas suas próprias recompensas
DROP POLICY IF EXISTS "Users can view their own referral rewards" ON referral_rewards;
CREATE POLICY "Users can view their own referral rewards" ON referral_rewards
  FOR SELECT USING (auth.uid() = referrer_id);
