<?php
/**
 * Stops WordPress canonical redirects on WPGraphQL requests.
 *
 * When the static Next export is served from your apex (e.g. Cloudflare Pages) and WordPress
 * lives on a host panel URL, WP may 301 POST /graphql to the “Site Address” domain. That
 * domain then returns 405 (no PHP). Install this file as:
 *
 *   wp-content/mu-plugins/graphql-no-canonical-redirect.php
 *
 * (Create the mu-plugins folder if needed.) Then rebuild the static site.
 *
 * @package RinconesMexicanos
 */

if (!defined('ABSPATH')) {
    exit;
}

add_filter(
    'redirect_canonical',
    static function ($redirect_url) {
        if (
            class_exists('\WPGraphQL\Router')
            && method_exists('\WPGraphQL\Router', 'is_graphql_http_request')
            && \WPGraphQL\Router::is_graphql_http_request()
        ) {
            return false;
        }

        $uri = isset($_SERVER['REQUEST_URI']) ? (string) $_SERVER['REQUEST_URI'] : '';
        if ($uri !== '' && preg_match('#/(?:index\\.php\\?)?graphql#i', $uri) === 1) {
            return false;
        }

        return $redirect_url;
    },
    10,
    1
);
