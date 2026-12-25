-- ============================================================================
-- KieeraFest - MySQL 8.4 Migration (DB-level integrity constraints)
-- ============================================================================

ALTER TABLE `events`
  ADD CONSTRAINT `chk_events_quota` CHECK (`total_quota` > 0),
  ADD CONSTRAINT `chk_events_registered_bounds` CHECK (`registered_count` >= 0 AND `registered_count` <= `total_quota`),
  ADD CONSTRAINT `chk_events_dates` CHECK (`end_date` >= `start_date`);

ALTER TABLE `ticket_tiers`
  ADD CONSTRAINT `chk_ticket_tiers_price` CHECK (`price_idr` >= 0),
  ADD CONSTRAINT `chk_ticket_tiers_quota` CHECK (`quota` > 0),
  ADD CONSTRAINT `chk_ticket_tiers_sold_bounds` CHECK (`sold_count` >= 0 AND `sold_count` <= `quota`);

ALTER TABLE `event_sessions`
  ADD CONSTRAINT `chk_session_times` CHECK (`end_time` > `start_time`);
