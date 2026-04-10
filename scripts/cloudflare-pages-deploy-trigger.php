<?php
/**
 * Plugin Name: Rincones Cloudflare Deploy Trigger
 * Description: Triggers a Cloudflare Pages deploy hook when posts are published or updated.
 * Version: 1.0.0
 */

if (!defined('ABSPATH')) {
    exit;
}

define(
    'RINCONES_CF_DEPLOY_HOOK',
    'https://api.cloudflare.com/client/v4/pages/webhooks/deploy_hooks/15df93b4-26ff-4f9f-b30e-3e28fb0d411d'
);

/**
 * Send async deploy request to Cloudflare Pages.
 */
function rincones_trigger_cf_deploy($post_id, $post, $update) {
    if (wp_is_post_revision($post_id) || wp_is_post_autosave($post_id)) {
        return;
    }

    if (!is_object($post) || $post->post_type !== 'post') {
        return;
    }

    if ($post->post_status !== 'publish') {
        return;
    }

    wp_remote_post(
        RINCONES_CF_DEPLOY_HOOK,
        array(
            'timeout'  => 8,
            'blocking' => false,
            'headers'  => array(
                'Content-Type' => 'application/json',
            ),
            'body'     => wp_json_encode(
                array(
                    'post_id' => $post_id,
                    'slug'    => $post->post_name,
                    'event'   => $update ? 'post_updated' : 'post_published',
                )
            ),
        )
    );
}

add_action('save_post', 'rincones_trigger_cf_deploy', 20, 3);
